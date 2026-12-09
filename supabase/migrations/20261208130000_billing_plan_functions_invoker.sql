-- The plan-lookup functions don't need elevated rights: the billing tables'
-- RLS already limits signed-in users to their own rows, and service_role
-- bypasses RLS. Running them as the caller means a user asking for someone
-- else's plan just gets no rows, and nothing SECURITY DEFINER is exposed to
-- signed-in users (Supabase advisor 0029).
alter function public.billing_plan_for(uuid) security invoker;
alter function public.my_billing_plan() security invoker;
grant execute on function public.billing_plan_for(uuid) to authenticated;
