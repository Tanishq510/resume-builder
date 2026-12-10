"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { PLANS, type PaidPlanId, type PlanId } from "@/lib/billing/plans";
import { BUILDER_PATH } from "@/lib/routes";

type Status = { signedIn: boolean; plan: PlanId; accessUntil?: string | null; source?: string | null };
type Phase = "waiting" | "active" | "failed" | "slow" | "signed_out";

const POLL_MS = 2000;
const GIVE_UP_MS = 60_000;

export function ReturnClient({
  checkoutStatus,
  expectedPlan,
}: {
  checkoutStatus: string | null;
  expectedPlan: PaidPlanId | null;
}) {
  const failedAtCheckout = checkoutStatus === "failed" || checkoutStatus === "cancelled";
  const [phase, setPhase] = useState<Phase>(failedAtCheckout ? "failed" : "waiting");
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    if (failedAtCheckout) return;
    let stopped = false;
    const started = Date.now();

    async function poll() {
      try {
        const res = await fetch("/api/billing/status", { cache: "no-store" });
        const body = (await res.json()) as Status;
        if (stopped) return;
        if (!body.signedIn) {
          setPhase("signed_out");
          return;
        }
        // Active once the webhook has recorded a paid plan. If they bought a
        // specific plan, wait for that one (a lingering weekly pass mustn't
        // count as "your new monthly plan is active").
        const matches = expectedPlan ? body.plan === expectedPlan : body.plan !== "free";
        if (matches) {
          setStatus(body);
          setPhase("active");
          trackEvent("purchase_activated", { plan: body.plan });
          return;
        }
      } catch {
        // network blip: keep polling
      }
      if (Date.now() - started > GIVE_UP_MS) {
        setPhase("slow");
        return;
      }
      setTimeout(poll, POLL_MS);
    }
    void poll();
    return () => {
      stopped = true;
    };
  }, [failedAtCheckout, expectedPlan]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        {phase === "waiting" && (
          <>
            <Loader2 size={36} className="mx-auto animate-spin text-slate-400" aria-hidden />
            <h1 className="mt-4 text-lg font-semibold text-slate-900">Confirming your payment…</h1>
            <p role="status" className="mt-2 text-sm text-slate-500">
              This usually takes a few seconds. Please keep this page open.
            </p>
          </>
        )}
        {phase === "active" && status && (
          <>
            <CheckCircle2 size={40} className="mx-auto text-emerald-600" aria-hidden />
            <h1 className="mt-4 text-lg font-semibold text-slate-900">
              {PLANS[status.plan].name} is active
            </h1>
            {status.accessUntil && (
              <p suppressHydrationWarning className="mt-2 text-sm text-slate-500">
                {status.source === "pass" ? "Access until " : "Next billing date: "}
                {new Date(status.accessUntil).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            )}
            <Link
              href={BUILDER_PATH}
              className="mt-6 inline-flex rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              Back to the builder
            </Link>
          </>
        )}
        {phase === "failed" && (
          <>
            <XCircle size={40} className="mx-auto text-red-500" aria-hidden />
            <h1 className="mt-4 text-lg font-semibold text-slate-900">Payment didn&apos;t go through</h1>
            <p className="mt-2 text-sm text-slate-500">You haven&apos;t been charged. You can try again.</p>
            <Link
              href="/pricing"
              className="mt-6 inline-flex rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              Back to plans
            </Link>
          </>
        )}
        {phase === "slow" && (
          <>
            <Clock size={40} className="mx-auto text-amber-500" aria-hidden />
            <h1 className="mt-4 text-lg font-semibold text-slate-900">Still confirming</h1>
            <p className="mt-2 text-sm text-slate-500">
              Your payment is taking longer than usual to confirm. You don&apos;t need to pay
              again: refresh this page in a minute, or{" "}
              <Link href="/contact" className="underline underline-offset-2">contact us</Link>{" "}
              if your plan still isn&apos;t active.
            </p>
          </>
        )}
        {phase === "signed_out" && (
          <>
            <Clock size={40} className="mx-auto text-amber-500" aria-hidden />
            <h1 className="mt-4 text-lg font-semibold text-slate-900">Sign in to see your plan</h1>
            <p className="mt-2 text-sm text-slate-500">
              Your payment is linked to the account you bought it with.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-flex rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              Sign in
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
