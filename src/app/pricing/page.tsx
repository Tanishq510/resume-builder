import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isPricingEnabled } from "@/lib/billing/plans";
import { FREE_PLAN, getCurrentPlan } from "@/lib/billing/currentPlan";
import { PricingClient } from "@/app/pricing/PricingClient";

export const metadata: Metadata = {
  title: "Pricing",
  // Not indexed until launch; the page 404s anyway while pricing is off.
  robots: { index: false, follow: false },
};

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // Hidden until the first paid feature ships (NEXT_PUBLIC_PRICING_ENABLED).
  if (!isPricingEnabled()) notFound();

  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let current = FREE_PLAN;
  let canManageBilling = false;
  if (user) {
    current = await getCurrentPlan(supabase);
    const { data: customer } = await supabase
      .from("billing_customers")
      .select("dodo_customer_id")
      .eq("user_id", user.id)
      .maybeSingle();
    canManageBilling = Boolean(customer?.dodo_customer_id);
  }

  return (
    <PricingClient
      signedIn={Boolean(user)}
      current={{ ...current, canManageBilling }}
      notice={
        params.checkout === "cancelled"
          ? "checkout_cancelled"
          : params.portal === "unavailable"
            ? "portal_unavailable"
            : null
      }
    />
  );
}
