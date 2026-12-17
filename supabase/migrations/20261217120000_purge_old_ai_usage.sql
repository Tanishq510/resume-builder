-- The privacy policy promises that AI request records are deleted after
-- 90 days. Usage limits only look back 30 days, so nothing older is needed.
-- Runs daily at 03:15 UTC. Payment records (billing_*) are not touched.
create extension if not exists pg_cron with schema pg_catalog;

grant usage on schema cron to postgres;

select cron.schedule(
  'purge-ai-usage-older-than-90-days',
  '15 3 * * *',
  $$delete from public.ai_usage where created_at < now() - interval '90 days'$$
);
