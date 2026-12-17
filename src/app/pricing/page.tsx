import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isPaidFeaturesLive } from "@/lib/billing/plans";
import { FREE_PLAN, getCurrentPlan } from "@/lib/billing/currentPlan";
import { PricingClient } from "@/app/pricing/PricingClient";
import { pricingFaq } from "@/app/pricing/pricingFaq";

const DESCRIPTION =
  "Building and downloading your resume is free forever. Optional AI tools: a 7-Day Pass for $9 one-time, Monthly at $20 a month, or Quarterly at $49 every 3 months.";

export const metadata: Metadata = {
  title: "Pricing and plans",
  description: DESCRIPTION,
  alternates: { canonical: "/pricing" },
  openGraph: {
    title: "Pricing and plans | createfreeresume.com",
    description: DESCRIPTION,
    url: "/pricing",
  },
};

function FaqJsonLd({ live }: { live: boolean }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: pricingFaq(live).map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // Before launch there's nothing to look up (and production has no billing
  // tables yet), so the page renders statically: every plan and price, with
  // the buy buttons disabled. /pricing is public either way.
  if (!isPaidFeaturesLive()) {
    return (
      <>
        <FaqJsonLd live={false} />
        <PricingClient
          live={false}
          signedIn={false}
          current={{ ...FREE_PLAN, canManageBilling: false }}
          notice={null}
        />
      </>
    );
  }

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
    <>
      <FaqJsonLd live />
      <PricingClient
        live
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
    </>
  );
}
