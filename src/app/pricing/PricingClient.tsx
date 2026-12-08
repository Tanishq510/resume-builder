"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, FileText, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { FullPageLoader } from "@/components/ui/FullPageLoader";
import { FAIR_USE, PLANS, type PaidPlanId, type PlanId } from "@/lib/billing/plans";
import type { CurrentPlan } from "@/lib/billing/currentPlan";

const FEATURES: Record<PlanId, string[]> = {
  free: [
    "Resume builder, every template, PDF download",
    `${FAIR_USE.free.roasts} AI resume roast`,
    "Portfolio website with a watermark",
  ],
  weekly: [
    "Everything in Free",
    `AI resume roasts (${FAIR_USE.weekly.roastsPerWeek} per week)`,
    `Tailor your resume to a job description (${FAIR_USE.weekly.tailoredResumesPerWeek} per week)`,
    "Download your portfolio site, no watermark",
  ],
  monthly: [
    "Everything in Free",
    `AI resume roasts (up to ${FAIR_USE.monthly.roastsPerMonth} a month)`,
    `Job-description tailoring (up to ${FAIR_USE.monthly.tailoredResumesPerMonth} a month)`,
    "Download your portfolio site, no watermark",
    "Cancel anytime",
  ],
  quarterly: [
    "Everything in Monthly",
    "Billed every 3 months",
    "Cancel anytime",
  ],
};

const ORDER: PlanId[] = ["free", "weekly", "monthly", "quarterly"];

// Fixed locale + suppressHydrationWarning: the server can't know the
// visitor's locale, and a date mismatch must not break hydration.
function formatDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusLine(current: CurrentPlan): string | null {
  if (current.plan === "free" || !current.accessUntil) return null;
  const date = formatDate(current.accessUntil);
  const name = PLANS[current.plan].name;
  if (current.source === "pass") return `Your ${name} is active until ${date}.`;
  return current.endsAtAccessUntil
    ? `Your ${name} plan is cancelled and ends on ${date}.`
    : `You're on the ${name} plan. It renews on ${date}.`;
}

const NOTICES: Record<string, string> = {
  checkout_cancelled: "Checkout was cancelled. You haven't been charged.",
  portal_unavailable: "The billing portal isn't available right now. Please try again in a minute.",
};

export function PricingClient({
  signedIn,
  current,
  notice,
}: {
  signedIn: boolean;
  current: CurrentPlan & { canManageBilling: boolean };
  notice: string | null;
}) {
  const [pending, setPending] = useState<PaidPlanId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const hasSubscription = current.source === "subscription";

  // Back/forward cache can restore this page with a button still spinning
  // after the user backs out of Dodo's checkout.
  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) setPending(null);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  async function buy(plan: PaidPlanId) {
    setError(null);
    setPending(plan);
    trackEvent("pricing_checkout_click", { plan, signed_in: signedIn });

    if (!signedIn) {
      // Same return-to mechanism as the rest of the app: the dashboard sends
      // the user back here after the Google round-trip.
      sessionStorage.setItem("postAuthReturnTo", "/pricing");
      await createClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      return;
    }

    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        checkout_url?: string;
        error?: string;
      };
      if (res.ok && body.checkout_url) {
        window.location.assign(body.checkout_url);
        return;
      }
      setError(
        body.error === "already_subscribed"
          ? "You already have a subscription. Use Manage billing to switch or cancel it."
          : "Couldn't open checkout. Please try again in a minute."
      );
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    }
    setPending(null);
  }

  const status = statusLine(current);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Leaving for Google or the payment page can take a few seconds on a
          phone; cover the plans so a second tap can't happen and it's clear
          something is on its way. Cleared on errors and on Back (pageshow). */}
      {pending && (
        <FullPageLoader
          message={signedIn ? "Opening secure checkout…" : "Redirecting to Google…"}
          zIndex="z-[70]"
        />
      )}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2 text-slate-900 hover:text-slate-700">
            <FileText size={20} />
            <span className="text-sm font-semibold">Free Resume Builder</span>
          </Link>
          <Link
            href="/"
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Back to builder
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        <h1 className="text-center text-3xl font-bold text-slate-900">Plans</h1>
        <p className="mt-2 text-center text-sm text-slate-500">
          Prices in USD. Taxes are calculated at checkout.
        </p>

        {(notice || error || status) && (
          <div className="mx-auto mt-6 max-w-xl space-y-2">
            {status && (
              <p
                suppressHydrationWarning
                className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800"
              >
                {status}
              </p>
            )}
            {notice && NOTICES[notice] && (
              <p className="rounded-md border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700">
                {NOTICES[notice]}
              </p>
            )}
            {error && (
              <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                {error}
              </p>
            )}
          </div>
        )}

        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ORDER.map((id) => {
            const plan = PLANS[id];
            const isCurrent = current.plan === id;
            const highlight = id === "quarterly";
            return (
              <li
                key={id}
                className={`flex flex-col rounded-xl border bg-white p-5 shadow-sm ${
                  highlight ? "border-slate-900" : "border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-slate-900">{plan.name}</h2>
                  {highlight && (
                    <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-white">
                      Best value
                    </span>
                  )}
                </div>
                <p className="mt-3">
                  <span className="text-3xl font-bold text-slate-900">${plan.priceUsd}</span>{" "}
                  <span className="text-sm text-slate-500">{plan.cadence}</span>
                </p>
                <p className="mt-1 min-h-[1.25rem] text-xs text-slate-500">{plan.note ?? ""}</p>

                <ul className="mt-4 flex-1 space-y-2 text-sm text-slate-700">
                  {FEATURES[id].map((f) => (
                    <li key={f} className="flex gap-2">
                      <Check size={16} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>

                <div className="mt-5">
                  <PlanAction
                    id={id}
                    isCurrent={isCurrent}
                    hasSubscription={hasSubscription}
                    canManageBilling={current.canManageBilling}
                    pending={pending}
                    onBuy={buy}
                  />
                </div>
              </li>
            );
          })}
        </ul>

        {current.canManageBilling && (
          <p className="mt-8 text-center text-sm text-slate-500">
            Invoices, card details and cancellation:{" "}
            <a href="/api/billing/portal" className="font-medium text-slate-900 underline underline-offset-2">
              Manage billing
            </a>
          </p>
        )}
      </main>
    </div>
  );
}

function PlanAction({
  id,
  isCurrent,
  hasSubscription,
  canManageBilling,
  pending,
  onBuy,
}: {
  id: PlanId;
  isCurrent: boolean;
  hasSubscription: boolean;
  canManageBilling: boolean;
  pending: PaidPlanId | null;
  onBuy: (plan: PaidPlanId) => void;
}) {
  const base = "flex w-full items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium";

  if (id === "free") {
    return (
      <Link href="/" className={`${base} border border-slate-300 text-slate-700 hover:bg-slate-50`}>
        Start building
      </Link>
    );
  }
  // A subscription is switched or cancelled in Dodo's portal, which handles
  // proration and billing dates; buying a second one here would double-bill.
  if (hasSubscription && (id !== "weekly" || isCurrent)) {
    return canManageBilling ? (
      <a href="/api/billing/portal" className={`${base} border border-slate-300 text-slate-700 hover:bg-slate-50`}>
        {isCurrent ? "Manage billing" : "Switch plan"}
      </a>
    ) : (
      <span className={`${base} border border-slate-200 text-slate-400`}>
        {isCurrent ? "Current plan" : "Not available"}
      </span>
    );
  }
  if (hasSubscription && id === "weekly") {
    return (
      <span className={`${base} border border-slate-200 text-slate-400`}>Included in your plan</span>
    );
  }

  const busy = pending === id;
  return (
    <button
      type="button"
      onClick={() => onBuy(id)}
      disabled={pending !== null}
      className={`${base} bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-60`}
    >
      {busy && <Loader2 size={15} className="animate-spin" aria-hidden />}
      {busy
        ? "Opening checkout…"
        : id === "weekly" && isCurrent
          ? "Add 7 more days"
          : PLANS[id].kind === "one_time"
            ? "Buy 7-day pass"
            : "Subscribe"}
    </button>
  );
}
