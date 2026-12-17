import { createClient } from "@/lib/supabase/server";
import { getCurrentPlan } from "@/lib/billing/currentPlan";
import { isPaidFeaturesLive } from "@/lib/billing/plans";

// The signed-in user's current plan. Polled by /billing/return while the
// webhook activates a fresh purchase.
export async function GET() {
  // Pricing off: the billing tables may not even exist in that database.
  if (!isPaidFeaturesLive()) return Response.json({ error: "not_found" }, { status: 404 });
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ signedIn: false, plan: "free" });

  const plan = await getCurrentPlan(supabase);
  return Response.json(
    { signedIn: true, ...plan },
    { headers: { "Cache-Control": "no-store" } }
  );
}
