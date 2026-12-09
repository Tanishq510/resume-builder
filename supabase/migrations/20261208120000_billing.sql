-- Dodo Payments billing.
--
-- Who can do what:
--   * Browser (anon/authenticated): read its OWN billing rows, nothing else.
--   * Webhook route (service_role key): billing_apply_event() only.
-- No table accepts inserts/updates from the browser, so a user can never
-- grant themselves a plan.
--
-- Plans: 'weekly'   = one-time 7-day pass (no auto-renew)
--        'monthly'  = Dodo subscription
--        'quarterly'= Dodo subscription
-- Which Dodo product is which plan is decided by the app (env vars) and
-- passed in as p_plan, so test-mode and live-mode product ids never leak
-- into the database.

create table public.billing_customers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  dodo_customer_id text not null unique,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.billing_subscriptions (
  subscription_id text primary key,
  -- Null until we learn whose it is: subscription events can arrive before
  -- the payment.succeeded that carries our user_id metadata.
  user_id uuid references auth.users (id) on delete set null,
  dodo_customer_id text,
  plan text check (plan in ('monthly', 'quarterly')), -- null = unknown product
  product_id text not null,
  status text not null,
  next_billing_date timestamptz,
  cancel_at_next_billing_date boolean not null default false,
  revoked_at timestamptz, -- set when the paying payment is fully refunded
  last_event_at timestamptz not null, -- ignore events older than this
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index billing_subscriptions_user_id_idx on public.billing_subscriptions (user_id);

create table public.billing_passes (
  payment_id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create index billing_passes_user_id_idx on public.billing_passes (user_id, ends_at);

create table public.billing_payments (
  payment_id text primary key,
  user_id uuid references auth.users (id) on delete set null,
  dodo_customer_id text,
  plan text,
  product_id text,
  subscription_id text,
  status text not null,
  total_amount integer,
  currency text,
  refunded_at timestamptz,
  paid_at timestamptz not null,
  updated_at timestamptz not null default now()
);
create index billing_payments_user_id_idx on public.billing_payments (user_id);

-- Dodo retries webhooks; each webhook-id is applied at most once.
create table public.billing_webhook_events (
  webhook_id text primary key,
  type text not null,
  result text,
  received_at timestamptz not null default now()
);

alter table public.billing_customers enable row level security;
alter table public.billing_subscriptions enable row level security;
alter table public.billing_passes enable row level security;
alter table public.billing_payments enable row level security;
alter table public.billing_webhook_events enable row level security;

create policy "Users read own billing customer" on public.billing_customers
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Users read own subscriptions" on public.billing_subscriptions
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Users read own passes" on public.billing_passes
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Users read own payments" on public.billing_payments
  for select to authenticated using (user_id = (select auth.uid()));
-- billing_webhook_events: no policies = no browser access at all.

-- Defence in depth on top of RLS: the browser roles can't write here even if
-- a permissive policy is added by mistake later.
revoke insert, update, delete, truncate on
  public.billing_customers, public.billing_subscriptions, public.billing_passes,
  public.billing_payments, public.billing_webhook_events
  from anon, authenticated;
revoke all on public.billing_webhook_events from anon, authenticated;

-- Applies one verified Dodo webhook event. Returns a short result string
-- that the route logs. Runs in one transaction: if anything fails, the
-- webhook-id isn't recorded and Dodo's retry gets a clean second attempt.
create or replace function public.billing_apply_event(
  p_webhook_id text,
  p_type text,
  p_occurred_at timestamptz,
  p_plan text,
  p_data jsonb
) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid;
  v_meta_user text := p_data -> 'metadata' ->> 'user_id';
  v_customer text := p_data -> 'customer' ->> 'customer_id';
  v_email text := lower(p_data -> 'customer' ->> 'email');
  v_payment_id text := p_data ->> 'payment_id';
  v_sub_id text := p_data ->> 'subscription_id';
  v_paid_at timestamptz;
  v_start timestamptz;
  v_rows integer;
  v_result text;
begin
  insert into public.billing_webhook_events (webhook_id, type)
  values (p_webhook_id, p_type)
  on conflict (webhook_id) do nothing;
  get diagnostics v_rows = row_count;
  if v_rows = 0 then
    return 'duplicate';
  end if;

  -- Whose event is this? Our own user_id metadata first (set server-side at
  -- checkout), then what we've already linked.
  if v_meta_user ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    select u.id into v_user from auth.users u where u.id = v_meta_user::uuid;
  end if;
  if v_user is null and v_customer is not null then
    select c.user_id into v_user from public.billing_customers c
    where c.dodo_customer_id = v_customer;
  end if;
  if v_user is null and v_sub_id is not null then
    select s.user_id into v_user from public.billing_subscriptions s
    where s.subscription_id = v_sub_id;
  end if;
  if v_user is null and p_type like 'refund.%' then
    select p.user_id into v_user from public.billing_payments p
    where p.payment_id = v_payment_id;
  end if;

  -- Remember user <-> Dodo customer (needed for the customer portal). Never
  -- re-point a customer id that already belongs to a different user.
  if v_user is not null and v_customer is not null and not exists (
    select 1 from public.billing_customers c
    where c.dodo_customer_id = v_customer and c.user_id <> v_user
  ) then
    insert into public.billing_customers (user_id, dodo_customer_id, email)
    values (v_user, v_customer, v_email)
    on conflict (user_id) do update
      set dodo_customer_id = excluded.dodo_customer_id,
          email = excluded.email,
          updated_at = now();
  end if;

  if p_type in ('payment.succeeded', 'payment.failed') then
    v_paid_at := coalesce((p_data ->> 'created_at')::timestamptz, p_occurred_at);
    insert into public.billing_payments (
      payment_id, user_id, dodo_customer_id, plan, product_id, subscription_id,
      status, total_amount, currency, paid_at
    ) values (
      v_payment_id, v_user, v_customer, p_plan,
      p_data -> 'product_cart' -> 0 ->> 'product_id', v_sub_id,
      case when p_type = 'payment.succeeded' then 'succeeded' else 'failed' end,
      (p_data ->> 'total_amount')::integer, p_data ->> 'currency', v_paid_at
    )
    on conflict (payment_id) do update
      set user_id = coalesce(public.billing_payments.user_id, excluded.user_id),
          -- a late 'failed' must not overwrite a 'succeeded'
          status = case when public.billing_payments.status = 'succeeded'
                        then 'succeeded' else excluded.status end,
          updated_at = now();

    if p_type = 'payment.failed' then
      return 'payment_failed_recorded';
    end if;

    -- Claim subscriptions this payment created that arrived before we knew
    -- the user.
    if v_user is not null then
      update public.billing_subscriptions s
      set user_id = v_user, updated_at = now()
      where s.user_id is null
        and s.subscription_id in (
          select jsonb_array_elements_text(coalesce(p_data -> 'subscription_ids', '[]'::jsonb))
          union select v_sub_id
        );
    end if;

    if p_plan = 'weekly' and v_sub_id is null then
      if v_user is null then
        return 'weekly_pass_unassigned';
      end if;
      -- Stack on top of an active pass instead of wasting the overlap.
      select greatest(v_paid_at, coalesce(max(bp.ends_at), v_paid_at)) into v_start
      from public.billing_passes bp
      where bp.user_id = v_user and bp.revoked_at is null and bp.ends_at > v_paid_at;
      insert into public.billing_passes (payment_id, user_id, starts_at, ends_at)
      values (v_payment_id, v_user, v_start, v_start + interval '7 days')
      on conflict (payment_id) do nothing;
      return 'weekly_pass_granted';
    end if;

    return case when v_user is null then 'payment_unassigned' else 'payment_recorded' end;
  end if;

  if p_type = 'refund.succeeded' then
    if coalesce((p_data ->> 'is_partial')::boolean, false) then
      return 'partial_refund_ignored';
    end if;
    update public.billing_payments
      set refunded_at = p_occurred_at, updated_at = now()
      where payment_id = v_payment_id;
    update public.billing_passes
      set revoked_at = p_occurred_at
      where payment_id = v_payment_id and revoked_at is null;
    update public.billing_subscriptions s
      set revoked_at = p_occurred_at, updated_at = now()
      from public.billing_payments p
      where p.payment_id = v_payment_id
        and p.subscription_id = s.subscription_id
        and s.revoked_at is null;
    return 'refund_applied';
  end if;

  if p_type like 'subscription.%' then
    insert into public.billing_subscriptions (
      subscription_id, user_id, dodo_customer_id, plan, product_id, status,
      next_billing_date, cancel_at_next_billing_date, last_event_at
    ) values (
      v_sub_id, v_user, v_customer, p_plan, p_data ->> 'product_id', p_data ->> 'status',
      (p_data ->> 'next_billing_date')::timestamptz,
      coalesce((p_data ->> 'cancel_at_next_billing_date')::boolean, false),
      p_occurred_at
    )
    on conflict (subscription_id) do update
      set user_id = coalesce(public.billing_subscriptions.user_id, excluded.user_id),
          dodo_customer_id = excluded.dodo_customer_id,
          plan = excluded.plan,
          product_id = excluded.product_id,
          status = excluded.status,
          next_billing_date = excluded.next_billing_date,
          cancel_at_next_billing_date = excluded.cancel_at_next_billing_date,
          -- a renewal after a refund is a new paid period
          revoked_at = case
            when p_type = 'subscription.renewed'
             and public.billing_subscriptions.revoked_at < p_occurred_at then null
            else public.billing_subscriptions.revoked_at end,
          last_event_at = excluded.last_event_at,
          updated_at = now()
      -- Dodo doesn't guarantee order: never let an older event win.
      where public.billing_subscriptions.last_event_at <= excluded.last_event_at;
    get diagnostics v_rows = row_count;
    v_result := case when v_rows = 0 then 'subscription_stale_event_ignored'
                     when v_user is null then 'subscription_unassigned'
                     else 'subscription_updated' end;
    return v_result;
  end if;

  return 'ignored';
end;
$$;

-- What a user currently has. One row, or none for free users.
create or replace function public.billing_plan_for(p_user uuid)
returns table (plan text, access_until timestamptz, source text, cancel_at_period_end boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with candidates as (
    select s.plan, s.next_billing_date as access_until, 'subscription'::text as source,
           s.cancel_at_next_billing_date as cancel_at_period_end,
           case s.plan when 'quarterly' then 1 else 2 end as priority
    from public.billing_subscriptions s
    where s.user_id = p_user
      and s.plan is not null
      and s.revoked_at is null
      and (
        s.status in ('active', 'past_due')
        -- cancelled mid-period: keep what they paid for
        or (s.status = 'cancelled' and s.next_billing_date > now())
      )
    union all
    select 'weekly', max(bp.ends_at), 'pass', true, 3
    from public.billing_passes bp
    where bp.user_id = p_user and bp.revoked_at is null and bp.ends_at > now()
    having bool_or(bp.starts_at <= now())
  )
  select c.plan, c.access_until, c.source, c.cancel_at_period_end
  from candidates c
  order by c.priority, c.access_until desc nulls last
  limit 1;
$$;

-- The browser-safe wrapper: always the caller's own plan.
create or replace function public.my_billing_plan()
returns table (plan text, access_until timestamptz, source text, cancel_at_period_end boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select * from public.billing_plan_for((select auth.uid()));
$$;

revoke execute on function public.billing_apply_event(text, text, timestamptz, text, jsonb)
  from public, anon, authenticated;
revoke execute on function public.billing_plan_for(uuid) from public, anon, authenticated;
revoke execute on function public.my_billing_plan() from public, anon;
grant execute on function public.billing_apply_event(text, text, timestamptz, text, jsonb) to service_role;
grant execute on function public.billing_plan_for(uuid) to service_role;
grant execute on function public.my_billing_plan() to authenticated;
