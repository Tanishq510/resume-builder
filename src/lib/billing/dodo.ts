// Server-only: reads secret env vars. Import only from route handlers and
// server components.
import DodoPayments from "dodopayments";
import { PAID_PLAN_IDS, PLANS, type PaidPlanId } from "@/lib/billing/plans";

export class BillingNotConfiguredError extends Error {
  constructor(missing: string) {
    super(`Billing is not configured: ${missing}`);
    this.name = "BillingNotConfiguredError";
  }
}

// The env var names come from the plan config (lib/billing/plans.ts), so a
// plan and its Dodo product are defined in one place.
export function productIdForPlan(plan: PaidPlanId): string | null {
  const envName = PLANS[plan].dodoProductEnv;
  return (envName && process.env[envName]?.trim()) || null;
}

/** Maps a Dodo product id back to our plan. Unknown products return null. */
export function planForProductId(productId: string | null | undefined): PaidPlanId | null {
  if (!productId) return null;
  for (const plan of PAID_PLAN_IDS) {
    if (productIdForPlan(plan) === productId) return plan;
  }
  return null;
}

export function getDodoClient(): DodoPayments {
  const bearerToken = process.env.DODO_PAYMENTS_API_KEY?.trim();
  if (!bearerToken) throw new BillingNotConfiguredError("DODO_PAYMENTS_API_KEY");

  // Only for local testing against a stand-in server. The SDK refuses
  // baseURL + environment together, so pick one.
  const baseURL = process.env.DODO_PAYMENTS_BASE_URL?.trim();
  if (baseURL) return new DodoPayments({ bearerToken, baseURL });

  // No default on purpose: production must say live_mode explicitly, and a
  // missing value must never silently charge (or not charge) real cards.
  const environment = process.env.DODO_PAYMENTS_ENVIRONMENT?.trim();
  if (environment !== "test_mode" && environment !== "live_mode") {
    throw new BillingNotConfiguredError("DODO_PAYMENTS_ENVIRONMENT (test_mode | live_mode)");
  }
  return new DodoPayments({ bearerToken, environment, baseURL: null });
}
