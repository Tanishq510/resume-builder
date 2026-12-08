// Server-only Supabase client with the secret (service-role) key. It bypasses
// RLS, so use it ONLY where there is no user session and the caller has been
// verified another way (e.g. a signature-checked webhook). Never import this
// from a client component.
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // SUPABASE_SECRET_KEY is the new "sb_secret_…" key; the legacy
  // service_role JWT works the same way.
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase admin client is not configured (SUPABASE_SECRET_KEY).");
  }
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
