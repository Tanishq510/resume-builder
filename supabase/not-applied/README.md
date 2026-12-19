# Not applied to production

`20261217120000_purge_old_ai_usage.sql` schedules a daily job that deletes
AI request records older than 90 days. It runs on staging only. Production
doesn't use it (decided 18 Dec 2026), and the privacy policy says AI records
are kept with the account and deleted with it instead.

If you turn it on later, move it back to `supabase/migrations/`, apply it to
production, and update the privacy policy's "Keeping and deleting your data"
section in the same change.
