"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { useResumeStore } from "@/store/resumeStore";
import { isPricingEnabled, PLANS, type PlanId } from "@/lib/billing/plans";
import { TAILOR_LIMITS } from "@/lib/ai/tailorShared";
import { trackEvent } from "@/lib/analytics";
import { TailorDialog } from "@/components/ai/TailorDialog";

/** Entry point for "tailor to a job description" in the editor's side column. */
export function TailorCard() {
  // Build-time flag: the whole feature stays out of production until launch.
  if (!isPricingEnabled()) return null;
  return <TailorCardInner />;
}

function TailorCardInner() {
  const { user, loading } = useAuth();
  const isSamplePreview = useResumeStore((s) => s.isSamplePreview);
  const hasContent = useResumeStore(
    (s) => s.resume.experience.length > 0 || s.resume.projects.length > 0
  );
  const [plan, setPlan] = useState<PlanId | null>(null);
  const [open, setOpen] = useState(false);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetch("/api/billing/status", { cache: "no-store" })
      .then((r) => r.json())
      .then((b: { plan?: PlanId }) => {
        if (!cancelled) setPlan(b.plan ?? "free");
      })
      .catch(() => {
        if (!cancelled) setPlan("free");
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (loading) return null;
  const effectivePlan: PlanId = userId ? (plan ?? "free") : "free";
  const paid = effectivePlan !== "free";
  const limit = paid ? TAILOR_LIMITS[effectivePlan as keyof typeof TAILOR_LIMITS] : null;
  const disabledReason = isSamplePreview || !hasContent ? "Add your own experience first" : null;

  return (
    <div className="mb-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white">
          <Sparkles size={15} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-slate-900">Tailor to a job</p>
            {!paid && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                Paid
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-600">
            Paste a job description. We suggest rewrites to match it, and you approve each one.
          </p>
          {paid && limit && plan && (
            <p className="mt-1 text-[11px] text-slate-500">
              {PLANS[effectivePlan].name}: up to {limit.limit} tailorings every {limit.days} days
            </p>
          )}
        </div>
      </div>

      <div className="mt-3">
        {paid ? (
          <button
            type="button"
            disabled={!!disabledReason}
            onClick={() => {
              trackEvent("tailor_open", { plan: effectivePlan });
              setOpen(true);
            }}
            className="w-full rounded-md bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {disabledReason ?? "Tailor to a job"}
          </button>
        ) : (
          <Link
            href="/pricing"
            onClick={() => trackEvent("tailor_upsell_click", { signed_in: Boolean(userId) })}
            className="block w-full rounded-md border border-slate-300 px-3.5 py-2 text-center text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            See plans
          </Link>
        )}
      </div>

      {open && <TailorDialog onClose={() => setOpen(false)} />}
    </div>
  );
}
