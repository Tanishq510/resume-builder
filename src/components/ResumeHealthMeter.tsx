"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { computeResumeHealth, tierLabels, HealthTier } from "@/lib/resumeHealth";

const TIER_STYLES: Record<HealthTier, { bar: string; text: string; ring: string }> = {
  excellent: { bar: "bg-emerald-500", text: "text-emerald-600", ring: "stroke-emerald-500" },
  good: { bar: "bg-blue-500", text: "text-blue-600", ring: "stroke-blue-500" },
  "getting-there": { bar: "bg-amber-500", text: "text-amber-600", ring: "stroke-amber-500" },
  "needs-work": { bar: "bg-rose-500", text: "text-rose-600", ring: "stroke-rose-500" },
};

export function ResumeHealthMeter() {
  const resume = useResumeStore((s) => s.resume);
  const [open, setOpen] = useState(false);
  const health = useMemo(() => computeResumeHealth(resume), [resume]);
  const style = TIER_STYLES[health.tier];
  const failingChecks = health.checks.filter((c) => !c.passed);

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 text-left"
      >
        <div className="flex items-center gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-50 text-sm font-bold ${style.text}`}
          >
            {health.score}
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Resume health:{" "}
              <span className={style.text}>{tierLabels[health.tier]}</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {failingChecks.length === 0
                ? "All completeness checks pass."
                : `${failingChecks.length} thing${
                    failingChecks.length === 1 ? "" : "s"
                  } to fix for a stronger resume.`}
            </p>
          </div>
        </div>
        <ChevronDown
          size={16}
          className={`shrink-0 text-slate-400 transition-transform ${
            open ? "" : "-rotate-90"
          }`}
        />
      </button>

      <div
        className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-valuenow={health.score}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Resume completeness score"
      >
        <div
          className={`h-full rounded-full transition-all ${style.bar}`}
          style={{ width: `${health.score}%` }}
        />
      </div>

      {open && (
        <ul className="mt-4 space-y-2.5">
          {health.checks.map((check) => (
            <li key={check.id} className="flex items-start gap-2.5 text-sm">
              {check.passed ? (
                <Check
                  size={15}
                  className="mt-0.5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
              ) : (
                <X
                  size={15}
                  className="mt-0.5 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
              )}
              <div>
                <p
                  className={
                    check.passed
                      ? "text-slate-500 line-through decoration-slate-300"
                      : "text-slate-800"
                  }
                >
                  {check.label}
                </p>
                {!check.passed && (
                  <p className="mt-0.5 text-xs text-slate-500">{check.tip}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
