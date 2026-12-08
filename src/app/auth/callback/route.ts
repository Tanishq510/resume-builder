import { NextResponse, after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { claimWelcomeEmail, sendWelcomeEmail } from "@/lib/email/welcome";
import { encryptDriveToken } from "@/lib/driveTokenCrypto";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Google only returns a refresh_token on first consent for a given
      // scope set (or when we force prompt=consent for incremental auth —
      // see the Drive connect flow). Routine sign-ins won't include one, so
      // only overwrite the stored token when we actually receive a new one.
      const driveRefreshToken = data.session?.provider_refresh_token;
      if (driveRefreshToken && data.session?.user) {
        // Stored encrypted (see driveTokenCrypto.ts). If the key isn't
        // configured, don't fall back to plain text: skip storing it, and
        // Drive uploads report the server as misconfigured instead.
        try {
          await supabase
            .from("profiles")
            .update({ drive_refresh_token: encryptDriveToken(driveRefreshToken) })
            .eq("id", data.session.user.id);
        } catch (err) {
          console.error("Drive token not stored:", err);
        }
      }
      // One-time welcome email for brand-new accounts. The claim is a quick
      // conditional update done now (while the session is fresh); the actual
      // render + SMTP send runs after the redirect so sign-in isn't slowed.
      const user = data.session?.user;
      if (user && (await claimWelcomeEmail(supabase, user.id))) {
        after(() => sendWelcomeEmail(supabase, user, origin));
      }
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
