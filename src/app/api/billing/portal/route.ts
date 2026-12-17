import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getDodoClient } from "@/lib/billing/dodo";
import { isPaidFeaturesLive } from "@/lib/billing/plans";

// Sends the signed-in user to Dodo's customer portal (cancel, change card,
// invoices). The customer id comes from the user's own billing row (RLS),
// never from the query string, so nobody can open someone else's portal.
export async function GET(request: Request) {
  // Pricing off (production until launch): there's no billing to manage.
  if (!isPaidFeaturesLive()) return new NextResponse(null, { status: 404 });
  const origin = new URL(request.url).origin;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(`${origin}/login`, 303);

  const { data: customer } = await supabase
    .from("billing_customers")
    .select("dodo_customer_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!customer?.dodo_customer_id) {
    return NextResponse.redirect(`${origin}/pricing`, 303);
  }

  try {
    const session = await getDodoClient().customers.customerPortal.create(
      customer.dodo_customer_id,
      { return_url: `${origin}/pricing` }
    );
    return NextResponse.redirect(session.link, 303);
  } catch (err) {
    console.error("[billing/portal]", err);
    return NextResponse.redirect(`${origin}/pricing?portal=unavailable`, 303);
  }
}
