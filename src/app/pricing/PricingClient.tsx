"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Loader2, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { FullPageLoader } from "@/components/ui/FullPageLoader";
import { SiteHeader } from "@/components/templates/SiteHeader";
import { Faq } from "@/components/templates/Faq";
import { PLAN_ORDER, PLANS, type PaidPlanId, type PlanId } from "@/lib/billing/plans";
import type { CurrentPlan } from "@/lib/billing/currentPlan";
import { BUILDER_PATH } from "@/lib/routes";
import { pricingFaq } from "@/app/pricing/pricingFaq";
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
  live,
  signedIn,
  current,
  notice,
}: {
  /** Paid features launched (isPaidFeaturesLive). False: buttons disabled. */
  live: boolean;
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
    if (!live) return;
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
    <div className="flex min-h-screen flex-col bg-white">
      {/* Leaving for Google or the payment page can take a few seconds on a
          phone; cover the plans so a second tap can't happen and it's clear
          something is on its way. Cleared on errors and on Back (pageshow). */}
      {pending && (
        <FullPageLoader
          message={signedIn ? "Opening secure checkout…" : "Redirecting to Google…"}
          zIndex="z-[70]"
        />
      )}
      <SiteHeader />

      <main className="flex-1">
        <section className="mx-auto max-w-[1200px] px-4 pb-6 pt-12 sm:px-6 sm:pt-16">
          <h1 className="max-w-2xl text-[34px] font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl">
            Free to build. Pay only for the AI tools.
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            Building a resume, every template and PDF downloads are free forever. The paid plans add Resume
            Roast and job-description tailoring. Prices are in US dollars; any tax is added at checkout.
          </p>

          {!live && (
            <p
              data-testid="launch-notice"
              className="mt-6 max-w-2xl rounded-2xl bg-marker-soft px-5 py-4 text-[15px] leading-relaxed text-marker-ink"
            >
              <span className="font-semibold">Paid plans are launching soon.</span>{" "}
              You can&apos;t buy them yet
              and nothing is charged. Everything in Free works today.
            </p>
          )}

          {(notice || error || status) && (
            <div className="mt-6 max-w-2xl space-y-2">
              {status && (
                <p
                  suppressHydrationWarning
                  className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800"
                >
                  {status}
                </p>
              )}
              {notice && NOTICES[notice] && (
                <p className="rounded-xl border border-rule bg-white px-4 py-2.5 text-sm text-ink-soft">
                  {NOTICES[notice]}
                </p>
              )}
              {error && (
                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                  {error}
                </p>
              )}
            </div>
          )}
        </section>

        <section aria-label="Plans" className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {PLAN_ORDER.map((id) => {
              const plan = PLANS[id];
              const isCurrent = live && current.plan === id;
              const highlight = id === "quarterly";
              return (
                <li
                  key={id}
                  data-plan={id}
                  className={`flex flex-col rounded-3xl bg-white p-6 ${
                    highlight ? "ring-2 ring-ink" : "ring-1 ring-rule"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-bold tracking-tight text-ink">{plan.name}</h2>
                    {highlight && (
                      <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-semibold text-white">
                        Best value
                      </span>
                    )}
                  </div>
                  <p className="mt-4 flex items-baseline gap-2">
                    <span data-testid="price" className="text-[44px] font-bold leading-none tracking-tight text-ink">
                      ${plan.priceUsd}
                    </span>
                    <span className="text-[15px] text-graphite">{plan.cadence}</span>
                  </p>
                  <p className="mt-3 text-sm font-medium text-ink">{plan.billing}</p>
                  <p className="mt-0.5 min-h-[1.25rem] text-sm text-graphite">{plan.note ?? ""}</p>

                  <ul className="mt-5 flex-1 space-y-3 border-t border-rule pt-5 text-[15px] text-ink-soft">
                    {plan.features.map((f) => (
                      <li key={f.text} className="flex gap-2.5">
                        <Check size={17} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden />
                        <span>
                          <span className="text-ink">{f.text}</span>
                          {f.paidAi && !live && (
                            <span className="ml-1.5 inline-block whitespace-nowrap rounded-full bg-marker-soft px-2 py-0.5 align-[1px] text-xs font-semibold text-marker-ink">
                              Launching soon
                            </span>
                          )}
                          {f.detail && <span className="mt-0.5 block text-[13px] text-graphite">{f.detail}</span>}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6">
                    <PlanAction
                      id={id}
                      live={live}
                      isCurrent={isCurrent}
                      hasSubscription={live && hasSubscription}
                      canManageBilling={current.canManageBilling}
                      pending={pending}
                      onBuy={buy}
                    />
                  </div>
                </li>
              );
            })}
          </ul>

          {live && current.canManageBilling && (
            <p className="mt-6 text-center text-sm text-graphite">
              Invoices, card details and cancellation:{" "}
              <a href="/api/billing/portal" className="font-semibold text-ink underline underline-offset-2">
                Manage billing
              </a>
            </p>
          )}

          <div className="mt-8 flex flex-col gap-4 rounded-3xl bg-desk p-6 sm:flex-row sm:items-start sm:gap-5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-ink ring-1 ring-rule">
              <Lock size={18} aria-hidden />
            </span>
            <div className="text-[15px] leading-relaxed text-ink-soft">
              <p className="font-semibold text-ink">Payments processed securely by Dodo Payments</p>
              <p className="mt-1">
                Dodo Payments is the merchant of record: they take the payment, issue the receipt and handle any
                sales tax. createfreeresume.com never sees or stores your card details.
              </p>
              <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                <Link href="/refund" className="font-semibold text-ink underline underline-offset-2">
                  Refund and cancellation policy
                </Link>
                <Link href="/terms" className="font-semibold text-ink underline underline-offset-2">
                  Terms and conditions
                </Link>
              </p>
            </div>
          </div>
        </section>

        <div className="px-4 py-16 sm:px-6 sm:py-20">
          <Faq items={pricingFaq(live)} heading="Questions about plans" />
        </div>
      </main>
    </div>
  );
}

function PlanAction({
  id,
  live,
  isCurrent,
  hasSubscription,
  canManageBilling,
  pending,
  onBuy,
}: {
  id: PlanId;
  live: boolean;
  isCurrent: boolean;
  hasSubscription: boolean;
  canManageBilling: boolean;
  pending: PaidPlanId | null;
  onBuy: (plan: PaidPlanId) => void;
}) {
  const base =
    "flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-[15px] font-semibold transition-colors";
  const quiet = `${base} border border-rule text-ink hover:bg-desk`;
  const off = `${base} cursor-not-allowed border border-rule bg-desk text-graphite`;

  if (id === "free") {
    return (
      <Link href={BUILDER_PATH} className={quiet}>
        Start building
      </Link>
    );
  }
  if (!live) {
    return (
      <button type="button" disabled aria-disabled="true" className={off}>
        Launching soon
      </button>
    );
  }
  // A subscription is switched or cancelled in Dodo's portal, which handles
  // proration and billing dates; buying a second one here would double-bill.
  if (hasSubscription && (id !== "weekly" || isCurrent)) {
    return canManageBilling ? (
      <a href="/api/billing/portal" className={quiet}>
        {isCurrent ? "Manage billing" : "Switch plan"}
      </a>
    ) : (
      <span className={off}>{isCurrent ? "Current plan" : "Not available"}</span>
    );
  }
  if (hasSubscription && id === "weekly") {
    return <span className={off}>Included in your plan</span>;
  }

  const busy = pending === id;
  return (
    <button
      type="button"
      onClick={() => onBuy(id)}
      disabled={pending !== null}
      className={`${base} bg-ink text-white hover:bg-ink-soft disabled:opacity-60`}
    >
      {busy && <Loader2 size={15} className="animate-spin" aria-hidden />}
      {busy
        ? "Opening checkout…"
        : id === "weekly" && isCurrent
          ? "Add 7 more days"
          : PLANS[id].kind === "one_time"
            ? "Buy 7-Day Pass"
            : "Subscribe"}
    </button>
  );
}
