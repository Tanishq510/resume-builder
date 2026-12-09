"use client";

import { useEffect, useState } from "react";
import type { PlanId } from "@/lib/billing/plans";

// One /api/billing/status request per signed-in user per page, shared by
// every paid-feature card (tailor, roast) instead of one fetch each.
let cache: { userId: string; promise: Promise<PlanId> } | null = null;

function fetchPlan(userId: string): Promise<PlanId> {
  if (cache?.userId === userId) return cache.promise;
  const promise = fetch("/api/billing/status", { cache: "no-store" })
    .then((r) => r.json())
    .then((b: { plan?: PlanId }) => b.plan ?? "free")
    .catch(() => "free" as PlanId);
  cache = { userId, promise };
  return promise;
}

/** The signed-in user's plan; null while it's being looked up. "free" when signed out. */
export function usePlan(userId: string | undefined): PlanId | null {
  const [plan, setPlan] = useState<{ userId: string; plan: PlanId } | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    void fetchPlan(userId).then((p) => {
      if (!cancelled) setPlan({ userId, plan: p });
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (!userId) return "free";
  return plan?.userId === userId ? plan.plan : null;
}
