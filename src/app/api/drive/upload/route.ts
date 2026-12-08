import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  DriveTokenKeyMissingError,
  encryptDriveToken,
  isDriveTokenKeyConfigured,
  readDriveToken,
} from "@/lib/driveTokenCrypto";

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const DRIVE_FILES_URL = "https://www.googleapis.com/drive/v3/files";
const DRIVE_UPLOAD_URL =
  "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink";

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

function errorJson(error: string, status: number, detail?: string) {
  return NextResponse.json(
    { error, detail: detail?.slice(0, 500) },
    { status }
  );
}

// Drive doesn't dedupe by filename (two files can share an identical name),
// so re-saving with the same name would otherwise pile up duplicates. This
// searches for an existing, non-trashed file with that exact name and
// returns its id so the caller can overwrite it instead of creating a new
// one — matching the "Save" mental model users expect.
async function findExistingFileId(
  accessToken: string,
  filename: string
): Promise<string | null> {
  const escaped = filename.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
  const query = `name='${escaped}' and trashed=false`;
  const url = `${DRIVE_FILES_URL}?q=${encodeURIComponent(query)}&fields=files(id)&pageSize=1`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { files?: { id: string }[] };
  return data.files?.[0]?.id ?? null;
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return errorJson("unauthenticated", 401);
  }

  if (!isDriveTokenKeyConfigured()) {
    return errorJson(
      "server_misconfigured",
      500,
      "DRIVE_TOKEN_ENCRYPTION_KEY is not set (or not 32 bytes) on the server."
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("drive_refresh_token")
    .eq("id", user.id)
    .maybeSingle();

  const storedToken = profile?.drive_refresh_token;
  if (!storedToken) {
    return errorJson("not_connected", 400);
  }

  let refreshToken: string;
  try {
    const read = readDriveToken(storedToken);
    refreshToken = read.token;
    if (read.needsUpgrade) {
      // Saved before encryption existed: re-save it encrypted now.
      await supabase
        .from("profiles")
        .update({ drive_refresh_token: encryptDriveToken(refreshToken) })
        .eq("id", user.id);
    }
  } catch (err) {
    if (err instanceof DriveTokenKeyMissingError) {
      return errorJson("server_misconfigured", 500, err.message);
    }
    // Encrypted with a different key, or damaged: it can't be used, so
    // clear it and let the user reconnect Drive.
    await supabase
      .from("profiles")
      .update({ drive_refresh_token: null })
      .eq("id", user.id);
    return errorJson("reconnect_required", 401, "Stored Drive token could not be read.");
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return errorJson(
      "server_misconfigured",
      500,
      "GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET are not set on the server."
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
    const detail = tokenData.error_description ?? tokenData.error ?? "unknown";
    if (tokenData.error === "invalid_grant") {
      // The refresh token itself is actually invalid/revoked/expired —
      // reconnecting will fix this, so clear it and let the client retry
      // the connect flow.
      await supabase
        .from("profiles")
        .update({ drive_refresh_token: null })
        .eq("id", user.id);
      return errorJson("reconnect_required", 401, detail);
    }
    // Any other token-endpoint error (invalid_client, unauthorized_client,
    // etc.) is almost always a misconfigured GOOGLE_CLIENT_ID/SECRET on our
    // side, not a problem with this user's token — reconnecting wouldn't
    // help, so surface it plainly instead of looping the connect flow.
    return errorJson("token_exchange_failed", 502, detail);
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const filename = formData.get("filename");
  if (!(file instanceof Blob) || typeof filename !== "string") {
    return errorJson("invalid_request", 400);
  }

  const fileBuffer = Buffer.from(await file.arrayBuffer());
  const accessToken = tokenData.access_token;

  const existingFileId = await findExistingFileId(accessToken, filename);

  let uploadRes: Response;
  if (existingFileId) {
    uploadRes = await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${existingFileId}?uploadType=media&fields=id,webViewLink`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/pdf",
        },
        body: fileBuffer,
      }
    );
  } else {
    const boundary = `resumebuilder_${crypto.randomUUID()}`;
    const metadata = JSON.stringify({
      name: filename,
      mimeType: "application/pdf",
    });
    const body = Buffer.concat([
      Buffer.from(
        `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n--${boundary}\r\nContent-Type: application/pdf\r\n\r\n`
      ),
      fileBuffer,
      Buffer.from(`\r\n--${boundary}--`),
    ]);
    uploadRes = await fetch(DRIVE_UPLOAD_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": `multipart/related; boundary=${boundary}`,
      },
      body,
    });
  }

  if (!uploadRes.ok) {
    const bodyText = await uploadRes.text();
    return errorJson("upload_failed", 502, `${uploadRes.status}: ${bodyText}`);
  }

  const uploaded = (await uploadRes.json()) as {
    id: string;
    webViewLink?: string;
  };

  return NextResponse.json({ success: true, webViewLink: uploaded.webViewLink });
}
