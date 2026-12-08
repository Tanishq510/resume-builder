import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isDriveTokenKeyConfigured } from "@/lib/driveTokenCrypto";

// Tells the client whether Google Drive is connected, without ever exposing
// the stored refresh token itself to the browser.
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ connected: false });
  }
  if (!isDriveTokenKeyConfigured()) {
    return NextResponse.json({ connected: false, misconfigured: true });
  }

  const { data } = await supabase
    .from("profiles")
    .select("drive_refresh_token")
    .eq("id", user.id)
    .maybeSingle();

  return NextResponse.json({ connected: Boolean(data?.drive_refresh_token) });
}
