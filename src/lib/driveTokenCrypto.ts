import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// Google Drive refresh tokens are stored in profiles.drive_refresh_token,
// which the row's owner can read through the public API (owner-only RLS).
// Stored in plain text, anyone holding a user's session in the browser (an
// XSS bug, a malicious extension) could read the long-lived Google token.
// So the server encrypts it with a key that never reaches the browser:
// DRIVE_TOKEN_ENCRYPTION_KEY, 32 random bytes in base64
// (generate with: openssl rand -base64 32).
//
// Stored format: enc:v1:<iv>:<auth tag>:<ciphertext>, each base64.
// Tokens saved before this change are plain text; readDriveToken() still
// accepts them and reports needsUpgrade so the caller can re-save them
// encrypted.

const PREFIX = "enc:v1:";

export class DriveTokenKeyMissingError extends Error {
  constructor() {
    super("DRIVE_TOKEN_ENCRYPTION_KEY is not set on the server.");
  }
}

// True when the key is set and well-formed. Checked up front so a missing
// key shows a clear error instead of sending people round the Google
// connect flow again and again (the token could never be stored).
export function isDriveTokenKeyConfigured(): boolean {
  try {
    getKey();
    return true;
  } catch {
    return false;
  }
}

function getKey(): Buffer {
  const raw = process.env.DRIVE_TOKEN_ENCRYPTION_KEY;
  if (!raw) throw new DriveTokenKeyMissingError();
  const key = Buffer.from(raw, "base64");
  if (key.length !== 32) {
    throw new Error("DRIVE_TOKEN_ENCRYPTION_KEY must be 32 bytes, base64-encoded.");
  }
  return key;
}

export function encryptDriveToken(token: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${PREFIX}${iv.toString("base64")}:${tag.toString("base64")}:${ciphertext.toString("base64")}`;
}

export function readDriveToken(stored: string): {
  token: string;
  needsUpgrade: boolean;
} {
  if (!stored.startsWith(PREFIX)) {
    return { token: stored, needsUpgrade: true };
  }
  const [ivB64, tagB64, dataB64] = stored.slice(PREFIX.length).split(":");
  const decipher = createDecipheriv(
    "aes-256-gcm",
    getKey(),
    Buffer.from(ivB64, "base64")
  );
  decipher.setAuthTag(Buffer.from(tagB64, "base64"));
  const token = Buffer.concat([
    decipher.update(Buffer.from(dataB64, "base64")),
    decipher.final(),
  ]).toString("utf8");
  return { token, needsUpgrade: false };
}
