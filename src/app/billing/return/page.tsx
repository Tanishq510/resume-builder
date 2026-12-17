import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReturnClient } from "@/app/billing/return/ReturnClient";
import { isPaidPlanId, isPaidFeaturesLive } from "@/lib/billing/plans";

export const metadata: Metadata = {
  title: "Payment",
  robots: { index: false, follow: false },
};

// Dodo redirects here after checkout with ?status=…&payment_id=… (or
// subscription_id=…). Those query params are NOT proof of payment — anyone
// can type them — so this page only reflects what the webhook has recorded.
export default async function BillingReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  if (!isPaidFeaturesLive()) notFound();
  const params = await searchParams;
  const status = typeof params.status === "string" ? params.status : null;
  const plan = isPaidPlanId(params.plan) ? params.plan : null;
  return <ReturnClient checkoutStatus={status} expectedPlan={plan} />;
}
