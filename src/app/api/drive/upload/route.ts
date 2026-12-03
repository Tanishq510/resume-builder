import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const DRIVE_UPLOAD_URL =
  "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink";

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("drive_refresh_token")
    .eq("id", user.id)
    .maybeSingle();

  const refreshToken = profile?.drive_refresh_token;
  if (!refreshToken) {
    return NextResponse.json({ error: "not_connected" }, { status: 400 });
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.json(
      { error: "server_misconfigured" },
      { status: 500 }
    );
  }

  const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  const tokenData = (await tokenRes.json()) as GoogleTokenResponse;

  if (!tokenRes.ok || !tokenData.access_token) {
    // The stored refresh token is no longer valid (revoked access, expired,
    // etc). Clear it so the client knows to re-run the connect flow instead
    // of retrying with a token that will never work.
    await supabase
      .from("profiles")
      .update({ drive_refresh_token: null })
      .eq("id", user.id);
    return NextResponse.json({ error: "reconnect_required" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const filename = formData.get("filename");
  if (!(file instanceof Blob) || typeof filename !== "string") {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const boundary = `resumebuilder_${crypto.randomUUID()}`;
  const metadata = JSON.stringify({ name: filename, mimeType: "application/pdf" });
  const fileBuffer = Buffer.from(await file.arrayBuffer());

  const body = Buffer.concat([
    Buffer.from(
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n--${boundary}\r\nContent-Type: application/pdf\r\n\r\n`
    ),
    fileBuffer,
    Buffer.from(`\r\n--${boundary}--`),
  ]);

  const uploadRes = await fetch(DRIVE_UPLOAD_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      "Content-Type": `multipart/related; boundary=${boundary}`,
    },
    body,
  });

  if (!uploadRes.ok) {
    return NextResponse.json({ error: "upload_failed" }, { status: 502 });
  }

  const uploaded = (await uploadRes.json()) as {
    id: string;
    webViewLink?: string;
  };

  return NextResponse.json({ success: true, webViewLink: uploaded.webViewLink });
}
