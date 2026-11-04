"use client";

import { useEffect, useState } from "react";
import { Check, Sparkles } from "lucide-react";

const STEP_MS = 1200;

/** Shows a resume-shaped skeleton being "worked on" alongside a labeled list of the
 * actual LangGraph stages running server-side, so the wait reads as real progress
 * rather than a generic spinner. */
export function PipelineProgress({ steps }: { steps: string[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveIndex((i) => (i + 1) % steps.length);
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, [steps.length]);

  return (
    <div className="mt-4">
      <div className="relative h-28 overflow-hidden rounded-md border border-slate-200 bg-slate-50">
        <div className="absolute left-4 top-[14px] h-2 w-[52%] rounded-full bg-slate-300" />
        <div className="absolute left-4 top-[32px] h-1.5 w-[88%] rounded-full bg-slate-200" />
        <div className="absolute left-4 top-[44px] h-1.5 w-[80%] rounded-full bg-slate-200" />
        <div className="absolute left-4 top-[62px] h-1.5 w-[66%] rounded-full bg-slate-200" />
        <div className="absolute left-4 top-[74px] h-1.5 w-[84%] rounded-full bg-slate-200" />
        <div className="absolute left-4 top-[86px] h-1.5 w-[58%] rounded-full bg-slate-200" />
        <div className="pipeline-shimmer pointer-events-none absolute inset-0" />
        <Sparkles size={14} className="pipeline-sparkle absolute right-4 top-[10px] text-slate-400" />
      </div>

      <ol className="mt-3 flex flex-col gap-2">
        {steps.map((label, i) => {
          const state = i < activeIndex ? "done" : i === activeIndex ? "active" : "idle";
          return (
            <li
              key={label}
              className={`flex items-center gap-2.5 text-[13.5px] transition-colors ${
                state === "active"
                  ? "font-semibold text-slate-900"
                  : state === "done"
                    ? "text-slate-500"
                    : "text-slate-400"
              }`}
            >
              <span
                className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full border ${
                  state === "done"
                    ? "border-emerald-200 bg-emerald-50"
                    : state === "active"
                      ? "border-slate-900"
                      : "border-slate-300"
                }`}
              >
                {state === "done" && <Check size={10} className="text-emerald-600" />}
                {state === "active" && (
                  <span className="pipeline-dot-active h-1.5 w-1.5 rounded-full bg-slate-900" />
                )}
              </span>
              {label}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
