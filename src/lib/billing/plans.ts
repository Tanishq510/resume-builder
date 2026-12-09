// Plan catalogue. Safe to import from client components: no secrets here.
// Product ids live in server-only env vars (see lib/billing/dodo.ts) because
// test-mode and live-mode Dodo products have different ids.

export type PaidPlanId = "weekly" | "monthly" | "quarterly";
export type PlanId = "free" | PaidPlanId;

export const PAID_PLAN_IDS: readonly PaidPlanId[] = ["weekly", "monthly", "quarterly"];

export function isPaidPlanId(value: unknown): value is PaidPlanId {
  return typeof value === "string" && (PAID_PLAN_IDS as readonly string[]).includes(value);
}

export type PlanInfo = {
  id: PlanId;
  name: string;
  priceUsd: number;
  /** Shown under the price, e.g. "per month". */
  cadence: string;
  /** One-time pass vs auto-renewing subscription. */
  kind: "free" | "one_time" | "subscription";
  note?: string;
};

export const PLANS: Record<PlanId, PlanInfo> = {
  free: { id: "free", name: "Free", priceUsd: 0, cadence: "forever", kind: "free" },
  weekly: {
    id: "weekly",
    name: "7-day pass",
    priceUsd: 9,
    cadence: "one-time, 7 days",
    kind: "one_time",
    note: "No auto-renew",
  },
  monthly: {
    id: "monthly",
    name: "Monthly",
    priceUsd: 20,
    cadence: "per month",
    kind: "subscription",
  },
  quarterly: {
    id: "quarterly",
    name: "Quarterly",
    priceUsd: 49,
    cadence: "every 3 months",
    kind: "subscription",
    note: "$16.33/mo · save 18%",
  },
};

// Fair-use caps for the paid AI features, enforced per plan by ai_begin()
// (see TAILOR_LIMITS and ROAST_LIMITS). Roasts are paid-only for now: the
// free plan gets none until that's decided otherwise.
export const FAIR_USE = {
  free: { roasts: 0, tailoredResumes: 0 },
  weekly: { roastsPerWeek: 10, tailoredResumesPerWeek: 50 },
  monthly: { roastsPerMonth: 30, tailoredResumesPerMonth: 200 },
  quarterly: { roastsPerMonth: 30, tailoredResumesPerMonth: 200 },
} as const;

/**
 * Pricing, checkout and the billing menu entry stay hidden until this is
 * "true". Off in production until the first paid feature ships; turn it on
 * in Vercel's Preview environment to test on staging.
 */
export function isPricingEnabled(): boolean {
  return process.env.NEXT_PUBLIC_PRICING_ENABLED === "true";
}
