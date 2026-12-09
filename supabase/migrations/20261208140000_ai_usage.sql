-- AI feature usage: one row per AI call (tailor now; roast and cover letter
-- later). Enforces "paid plans only", fair-use caps and a per-minute rate
-- limit atomically, refunds failed calls, and caches results so the same
-- resume + same job never costs twice.
--
-- Writes happen only through ai_begin()/ai_finish(), called by the server
-- with the service-role key after it has verified the user's session.
-- Users can read their own rows (future "history" UI); nobody can write
-- from the browser, so nobody can refund or reset their own usage.

create table public.ai_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  action text not null check (action in ('tailor', 'roast', 'cover_letter')),
  status text not null default 'pending' check (status in ('pending', 'succeeded', 'failed')),
  input_hash text not null,
  plan text, -- plan at the time of the call
  model text,
  input_tokens integer,
  cached_input_tokens integer,
  output_tokens integer,
  cost_usd numeric(10, 6),
  result jsonb, -- validated output; reused for identical requests
  error text,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create index ai_usage_user_created_idx on public.ai_usage (user_id, created_at desc);
create index ai_usage_cache_idx on public.ai_usage (user_id, action, input_hash)
  where status = 'succeeded';

alter table public.ai_usage enable row level security;
create policy "Users read own AI usage" on public.ai_usage
  for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete, truncate on public.ai_usage from anon, authenticated;

-- Reserve one use. p_limits comes from the app's plan catalogue:
--   {"weekly": {"limit": 50, "days": 7}, "monthly": {"limit": 200, "days": 30}, ...}
-- A plan missing from p_limits gets no access to this action.
-- Returns jsonb with status: ok | cached | no_plan | rate_limited | limit_reached
create or replace function public.ai_begin(
  p_user uuid,
  p_action text,
  p_input_hash text,
  p_limits jsonb,
  p_per_minute integer default 10
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_plan text;
  v_rule jsonb;
  v_limit integer;
  v_days integer;
  v_used integer;
  v_recent integer;
  v_cached public.ai_usage%rowtype;
  v_id uuid;
begin
  -- One reservation at a time per user and action, so two parallel taps
  -- can't both squeeze under the cap.
  perform pg_advisory_xact_lock(hashtextextended(p_user::text || ':' || p_action, 0));

  select bp.plan into v_plan from public.billing_plan_for(p_user) bp;
  v_rule := p_limits -> v_plan;
  if v_plan is null or v_rule is null then
    return jsonb_build_object('status', 'no_plan');
  end if;
  v_limit := (v_rule ->> 'limit')::integer;
  v_days := (v_rule ->> 'days')::integer;

  -- Same resume + same job description: hand back the saved result, free.
  select * into v_cached from public.ai_usage u
  where u.user_id = p_user and u.action = p_action
    and u.input_hash = p_input_hash and u.status = 'succeeded'
  order by u.created_at desc
  limit 1;
  if found then
    return jsonb_build_object('status', 'cached', 'usage_id', v_cached.id, 'result', v_cached.result);
  end if;

  -- Every attempt counts toward the rate limit, failed ones too.
  select count(*) into v_recent from public.ai_usage u
  where u.user_id = p_user and u.created_at > now() - interval '1 minute';
  if v_recent >= p_per_minute then
    return jsonb_build_object('status', 'rate_limited');
  end if;

  -- Failed calls are refunded (not counted). A 'pending' row older than 10
  -- minutes belongs to a crashed request and stops counting too.
  select count(*) into v_used from public.ai_usage u
  where u.user_id = p_user and u.action = p_action
    and u.created_at > now() - make_interval(days => v_days)
    and (u.status = 'succeeded'
         or (u.status = 'pending' and u.created_at > now() - interval '10 minutes'));
  if v_used >= v_limit then
    return jsonb_build_object('status', 'limit_reached', 'limit', v_limit, 'days', v_days);
  end if;

  insert into public.ai_usage (user_id, action, input_hash, plan)
  values (p_user, p_action, p_input_hash, v_plan)
  returning id into v_id;
  return jsonb_build_object(
    'status', 'ok', 'usage_id', v_id, 'plan', v_plan,
    'limit', v_limit, 'days', v_days, 'remaining', v_limit - v_used - 1
  );
end;
$$;

-- Close a reservation. p_ok = false refunds it (failed rows don't count),
-- but tokens and cost are still recorded: we paid OpenAI either way.
create or replace function public.ai_finish(
  p_usage_id uuid,
  p_ok boolean,
  p_model text default null,
  p_input_tokens integer default null,
  p_cached_input_tokens integer default null,
  p_output_tokens integer default null,
  p_cost_usd numeric default null,
  p_result jsonb default null,
  p_error text default null
) returns void
language sql
security definer
set search_path = ''
as $$
  update public.ai_usage
  set status = case when p_ok then 'succeeded' else 'failed' end,
      model = p_model,
      input_tokens = p_input_tokens,
      cached_input_tokens = p_cached_input_tokens,
      output_tokens = p_output_tokens,
      cost_usd = p_cost_usd,
      result = case when p_ok then p_result end,
      error = left(p_error, 500),
      finished_at = now()
  where id = p_usage_id and status = 'pending';
$$;

revoke execute on function public.ai_begin(uuid, text, text, jsonb, integer) from public, anon, authenticated;
revoke execute on function public.ai_finish(uuid, boolean, text, integer, integer, integer, numeric, jsonb, text)
  from public, anon, authenticated;
grant execute on function public.ai_begin(uuid, text, text, jsonb, integer) to service_role;
grant execute on function public.ai_finish(uuid, boolean, text, integer, integer, integer, numeric, jsonb, text)
  to service_role;
