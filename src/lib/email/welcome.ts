import "server-only";
import { render } from "@react-email/render";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";
import { WelcomeEmail } from "@/emails/WelcomeEmail";
import { isEmailConfigured, sendEmail } from "@/lib/email/mailer";

export async function renderWelcomeEmail(props: { firstName?: string; siteUrl: string }) {
  const element = WelcomeEmail(props);
  const [html, text] = await Promise.all([
    render(element),
    render(element, { plainText: true }),
  ]);
  return { subject: "Welcome to Free Resume Builder 🎉", html, text };
}

// Atomically marks the welcome email as sent for this user. Returns true
// only for the one caller that flipped it from null — i.e. the first
// sign-in after sign-up — so it can never be sent twice.
export async function claimWelcomeEmail(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<boolean> {
  if (!isEmailConfigured()) return false;
  const { data, error } = await supabase
    .from("profiles")
    .update({ welcome_email_sent_at: new Date().toISOString() })
    .eq("id", userId)
    .is("welcome_email_sent_at", null)
    .select("id");
  return !error && !!data && data.length > 0;
}

export async function sendWelcomeEmail(
  supabase: SupabaseClient<Database>,
  user: User,
  siteUrl: string
) {
  if (!user.email) return;
  const fullName =
    (user.user_metadata?.full_name as string | undefined) ??
    (user.user_metadata?.name as string | undefined);
  const firstName = fullName?.trim().split(/\s+/)[0];
  try {
    const email = await renderWelcomeEmail({ firstName, siteUrl });
    await sendEmail({ to: user.email, ...email });
  } catch (err) {
    console.error("[welcome-email] send failed", err);
    // Release the claim so the next sign-in retries.
    await supabase
      .from("profiles")
      .update({ welcome_email_sent_at: null })
      .eq("id", user.id);
  }
}
