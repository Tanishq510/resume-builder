"use client";

import { useState } from "react";
import Link from "next/link";
import { Flame } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { useResumeStore } from "@/store/resumeStore";
import { isPricingEnabled, PLANS, type PlanId } from "@/lib/billing/plans";
import {
  ROAST_LIMITS,
  ROAST_MIN_CONTENT_CHARS,
  writtenContentLength,
} from "@/lib/ai/roastShared";
import { trackEvent } from "@/lib/analytics";
import { usePlan } from "@/components/billing/usePlan";
import { RoastDialog } from "@/components/ai/RoastDialog";

/** Entry point for "roast my resume" in the editor's side column. Paid plans only. */
export function RoastCard() {
  // Build-time flag: the whole feature stays out of production until launch.
  if (!isPricingEnabled()) return null;
  return <RoastCardInner />;
}

function RoastCardInner() {
  const { user, loading } = useAuth();
  const isSamplePreview = useResumeStore((s) => s.isSamplePreview);
  const enoughContent = useResumeStore(
    (s) => writtenContentLength(s.resume) >= ROAST_MIN_CONTENT_CHARS
  );
  const [open, setOpen] = useState(false);
  const userId = user?.id;
  const plan = usePlan(userId);

  if (loading) return null;
  const effectivePlan: PlanId = plan ?? "free";
  const paid = effectivePlan !== "free";
  const limit = paid ? ROAST_LIMITS[effectivePlan as keyof typeof ROAST_LIMITS] : null;
  const disabledReason =
    isSamplePreview || !enoughContent ? "Write a few bullet points first" : null;

  return (
    <div className="mb-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white">
          <Flame size={15} fill="currentColor" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-slate-900">Roast my resume</p>
            {!paid && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                Paid
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-600">
            Four levels from Soft to Hell Fire. Every burn comes with a fix.
          </p>
          {paid && limit && plan && (
            <p className="mt-1 text-[11px] text-slate-500">
              {PLANS[effectivePlan].name}: up to {limit.limit} roasts every {limit.days} days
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
              trackEvent("roast_open", { plan: effectivePlan });
              setOpen(true);
            }}
            className="w-full rounded-md bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {disabledReason ?? "Roast my resume"}
          </button>
        ) : (
          <Link
            href="/pricing"
            onClick={() => trackEvent("roast_upsell_click", { signed_in: Boolean(userId) })}
            className="block w-full rounded-md border border-slate-300 px-3.5 py-2 text-center text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            See plans
          </Link>
        )}
      </div>

      {open && <RoastDialog onClose={() => setOpen(false)} />}
    </div>
  );
}
