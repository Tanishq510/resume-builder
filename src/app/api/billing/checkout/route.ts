import { createClient } from "@/lib/supabase/server";
import { BillingNotConfiguredError, getDodoClient, productIdForPlan } from "@/lib/billing/dodo";
import { isPaidPlanId, isPaidFeaturesLive } from "@/lib/billing/plans";

// Creates a Dodo checkout session for the signed-in user and returns its URL.
// The user's id goes into the session metadata from the SERVER session, never
// from the request body, so nobody can buy a plan onto someone else's account
// (or have their payment credited to another user).

function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status });
}

export async function POST(request: Request) {
  if (!isPaidFeaturesLive()) return json(404, { error: "not_found" });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return json(401, { error: "sign_in_required" });

  const body = (await request.json().catch(() => null)) as { plan?: unknown } | null;
  const plan = body?.plan;
  if (!isPaidPlanId(plan)) return json(400, { error: "invalid_plan" });

  const productId = productIdForPlan(plan);
  if (!productId) {
    console.error("[billing/checkout] no product id configured for", plan);
    return json(500, { error: "server_misconfigured" });
  }

  // One subscription at a time: switching or cancelling goes through the
  // customer portal, which keeps Dodo's proration and billing dates right.
  const { data: current, error: planError } = await supabase.rpc("my_billing_plan");
  if (planError) {
    console.error("[billing/checkout] plan lookup failed", planError.message);
    return json(500, { error: "plan_lookup_failed" });
  }
  if (current?.[0]?.source === "subscription") {
    return json(409, { error: "already_subscribed", plan: current[0].plan });
  }

  // Reuse the Dodo customer we already know, so the portal shows one history.
  const { data: customer } = await supabase
    .from("billing_customers")
    .select("dodo_customer_id")
    .eq("user_id", user.id)
    .maybeSingle();

  const fullName =
    (user.user_metadata?.full_name as string | undefined) ??
    (user.user_metadata?.name as string | undefined) ??
    "";
  const origin = new URL(request.url).origin;

  try {
    const session = await getDodoClient().checkoutSessions.create({
      product_cart: [{ product_id: productId, quantity: 1 }],
      customer: customer?.dodo_customer_id
        ? { customer_id: customer.dodo_customer_id }
        : user.email
          ? { email: user.email, name: fullName || user.email }
          : undefined,
      metadata: { user_id: user.id, plan },
      return_url: `${origin}/billing/return?plan=${plan}`,
      cancel_url: `${origin}/pricing?checkout=cancelled`,
    });
    if (!session.checkout_url) {
      console.error("[billing/checkout] session without checkout_url", session.session_id);
      return json(502, { error: "checkout_unavailable" });
    }
    return json(200, { checkout_url: session.checkout_url });
  } catch (err) {
    if (err instanceof BillingNotConfiguredError) {
      console.error("[billing/checkout]", err.message);
      return json(500, { error: "server_misconfigured" });
    }
    console.error("[billing/checkout] Dodo error", err);
    return json(502, { error: "checkout_unavailable" });
  }
}
