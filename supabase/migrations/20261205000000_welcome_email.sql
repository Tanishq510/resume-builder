-- Tracks the one-time welcome email. Null = not sent yet. The auth callback
-- claims it with a conditional update (… where welcome_email_sent_at is
-- null) so concurrent sign-ins can never send it twice.
alter table public.profiles add column welcome_email_sent_at timestamptz;

-- Everyone who signed up before this feature already knows the product:
-- mark them as done so only genuinely new users get the email.
update public.profiles set welcome_email_sent_at = now()
  where welcome_email_sent_at is null;
