-- Stores the user's Google Drive OAuth refresh token (drive.file scope,
-- requested via incremental consent only when they first use "Save to
-- Google Drive" — not part of normal sign-in). Protected by the existing
-- profiles RLS policies (owner-only select/update).
alter table public.profiles add column drive_refresh_token text;
