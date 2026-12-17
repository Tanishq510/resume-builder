// Plan catalogue. Safe to import from client components: no secrets here.
// Product ids live in server-only env vars (see lib/billing/dodo.ts) because
// test-mode and live-mode Dodo products have different ids.

export type PaidPlanId = "weekly" | "monthly" | "quarterly";
export type PlanId = "free" | PaidPlanId;

export const PAID_PLAN_IDS: readonly PaidPlanId[] = ["weekly", "monthly", "quarterly"];

export function isPaidPlanId(value: unknown): value is PaidPlanId {
  return typeof value === "string" && (PAID_PLAN_IDS as readonly string[]).includes(value);
}

// Fair-use caps for the paid AI features, enforced per plan by ai_begin()
// over a rolling window (see TAILOR_LIMITS and ROAST_LIMITS). The pricing
// page prints these exact numbers, so change them here and nowhere else.
// Roasts are paid-only for now: the free plan gets none.
export const FAIR_USE = {
  free: { roasts: 0, tailoredResumes: 0 },
  weekly: { roastsPerWeek: 10, tailoredResumesPerWeek: 50 },
  monthly: { roastsPerMonth: 30, tailoredResumesPerMonth: 200 },
  quarterly: { roastsPerMonth: 30, tailoredResumesPerMonth: 200 },
} as const;

export type PlanFeature = {
  text: string;
  /** A second, smaller line, e.g. the Hell Fire language warning. */
  detail?: string;
  /**
   * A paid AI feature. While paid features aren't live it's shown with a
   * "Launching soon" tag, so the page never claims it can be used today.
   */
  paidAi?: boolean;
};

export type PlanInfo = {
  id: PlanId;
  name: string;
  /** Must equal the Dodo product's price exactly (test and live). */
  priceUsd: number;
  /** Shown under the price, e.g. "per month". */
  cadence: string;
  /** One-time pass vs auto-renewing subscription. */
  kind: "free" | "one_time" | "subscription";
  autoRenews: boolean;
  /** Plain-words billing line, e.g. "One payment. Doesn't renew." */
  billing: string;
  note?: string;
  /** Server env var holding this plan's Dodo product id (test and live ids differ). */
  dodoProductEnv?: string;
  features: PlanFeature[];
};

const ROAST_TONES_LINE = "Soft, Hard, Brutal or Hell Fire. Hell Fire uses strong language (swearing).";

export const PLANS: Record<PlanId, PlanInfo> = {
  free: {
    id: "free",
    name: "Free",
    priceUsd: 0,
    cadence: "forever",
    kind: "free",
    autoRenews: false,
    billing: "No card needed. Nothing to cancel.",
    features: [
      { text: "The resume builder with every template" },
      { text: "Unlimited PDF downloads, no watermark" },
      { text: "Import a PDF, Word, TXT or Markdown resume" },
      { text: "Resume score with fixes", detail: "With a free Google sign-in" },
      { text: "Save resumes online and to Google Drive", detail: "With a free Google sign-in" },
    ],
  },
  weekly: {
    id: "weekly",
    name: "7-Day Pass",
    priceUsd: 9,
    cadence: "one-time",
    kind: "one_time",
    autoRenews: false,
    billing: "One payment for 7 days. Doesn't renew.",
    dodoProductEnv: "DODO_PRODUCT_WEEKLY",
    features: [
      { text: "Everything in Free" },
      {
        text: `Tailor your resume to a job description: ${FAIR_USE.weekly.tailoredResumesPerWeek} tailored resumes`,
        detail: "Within your 7 days",
        paidAi: true,
      },
      {
        text: `Resume Roast in 4 tones: ${FAIR_USE.weekly.roastsPerWeek} roasts`,
        detail: ROAST_TONES_LINE,
        paidAi: true,
      },
    ],
  },
  monthly: {
    id: "monthly",
    name: "Monthly",
    priceUsd: 20,
    cadence: "per month",
    kind: "subscription",
    autoRenews: true,
    billing: "Renews every month until you cancel.",
    dodoProductEnv: "DODO_PRODUCT_MONTHLY",
    features: [
      { text: "Everything in Free" },
      {
        text: `Tailor your resume to a job description: up to ${FAIR_USE.monthly.tailoredResumesPerMonth} every 30 days`,
        paidAi: true,
      },
      {
        text: `Resume Roast in 4 tones: up to ${FAIR_USE.monthly.roastsPerMonth} every 30 days`,
        detail: ROAST_TONES_LINE,
        paidAi: true,
      },
      { text: "Cancel anytime" },
    ],
  },
  quarterly: {
    id: "quarterly",
    name: "Quarterly",
    priceUsd: 49,
    cadence: "every 3 months",
    kind: "subscription",
    autoRenews: true,
    billing: "Renews every 3 months until you cancel.",
    note: "$16.33 a month, save 18%",
    dodoProductEnv: "DODO_PRODUCT_QUARTERLY",
    features: [
      { text: "Everything in Free" },
      {
        text: `Tailor your resume to a job description: up to ${FAIR_USE.quarterly.tailoredResumesPerMonth} every 30 days`,
        paidAi: true,
      },
      {
        text: `Resume Roast in 4 tones: up to ${FAIR_USE.quarterly.roastsPerMonth} every 30 days`,
        detail: ROAST_TONES_LINE,
        paidAi: true,
      },
      { text: "Cancel anytime" },
    ],
  },
};

/** Display order on /pricing. */
export const PLAN_ORDER: readonly PlanId[] = ["free", "weekly", "monthly", "quarterly"];

/**
 * The launch switch for everything you pay for: checkout, billing, and the
 * AI tools themselves (UI and API).
 *   true  → plan buttons start checkout; Roast and Tailor work.
 *   false → /pricing still shows every plan and price, but the buttons are
 *           disabled ("Launching soon") and the AI tools stay hidden.
 * /pricing is public either way, so payment providers can see the prices.
 *
 * NEXT_PUBLIC_PRICING_ENABLED is this switch's old name. It's still read
 * when the new one isn't set, so staging keeps its test checkout until the
 * variable is renamed in Vercel.
 */
export function isPaidFeaturesLive(): boolean {
  const flag =
    process.env.NEXT_PUBLIC_PAID_FEATURES_LIVE ?? process.env.NEXT_PUBLIC_PRICING_ENABLED;
  return flag === "true";
}
