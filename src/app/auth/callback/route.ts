import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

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
        await supabase
          .from("profiles")
          .update({ drive_refresh_token: driveRefreshToken })
          .eq("id", data.session.user.id);
      }
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
