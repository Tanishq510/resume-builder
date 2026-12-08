import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";
import { isPaidPlanId, type PlanId } from "@/lib/billing/plans";

export type CurrentPlan = {
  plan: PlanId;
  /** When paid access ends (or renews), ISO string. Null for free. */
  accessUntil: string | null;
  source: "subscription" | "pass" | null;
  /** True for passes and for subscriptions set to cancel at period end. */
  endsAtAccessUntil: boolean;
  /** True when the user has a Dodo customer, i.e. the portal can open. */
  canManageBilling?: boolean;
};

export const FREE_PLAN: CurrentPlan = {
  plan: "free",
  accessUntil: null,
  source: null,
  endsAtAccessUntil: false,
};

/**
 * The caller's plan, via my_billing_plan() (runs as the signed-in user; RLS
 * limits it to their own rows). Use this for every paid-feature check on the
 * server — never trust a plan sent by the browser.
 */
export async function getCurrentPlan(
  supabase: SupabaseClient<Database>
): Promise<CurrentPlan> {
  const { data, error } = await supabase.rpc("my_billing_plan");
  if (error) {
    // Fail closed: an error must never grant paid access.
    console.error("[billing] my_billing_plan failed", error.message);
    return FREE_PLAN;
  }
  const row = data?.[0];
  if (!row || !isPaidPlanId(row.plan)) return FREE_PLAN;
  return {
    plan: row.plan,
    accessUntil: row.access_until,
    source: row.source === "subscription" ? "subscription" : "pass",
    endsAtAccessUntil: row.cancel_at_period_end,
  };
}
