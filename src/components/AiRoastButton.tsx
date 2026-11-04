"use client";

import { useState } from "react";
import { Flame, Loader2 } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { RoastModal } from "@/components/aiBuilder/RoastModal";
import { RoastLoadingModal } from "@/components/aiBuilder/RoastLoadingModal";
import { RoastResult } from "@/types/aiBuilder";

type Step =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "review"; result: RoastResult }
  | { kind: "error"; message: string };

export function AiRoastButton({
  asMenuItem = false,
  onTriggered,
}: {
  asMenuItem?: boolean;
  onTriggered?: () => void;
} = {}) {
  const resume = useResumeStore((s) => s.resume);
  const [step, setStep] = useState<Step>({ kind: "idle" });

  const flashError = (message: string) => {
    setStep({ kind: "error", message });
    window.setTimeout(() => setStep({ kind: "idle" }), 5000);
  };

  const runRoast = async () => {
    onTriggered?.();
    setStep({ kind: "loading" });
    try {
      const res = await fetch("/api/ai-roast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume }),
      });
      if (!res.ok) {
        throw new Error(
          "Couldn't reach the AI builder service. Make sure it's running locally on port 8000."
        );
      }
      const result: RoastResult = await res.json();
      setStep({ kind: "review", result });
    } catch (err) {
      flashError(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  return (
    <div className="relative">
      {asMenuItem ? (
        <button
          type="button"
          role="menuitem"
          onClick={runRoast}
          disabled={step.kind === "loading"}
          className="flex w-full items-start gap-2.5 px-3 py-2.5 text-left hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {step.kind === "loading" ? (
            <Loader2 size={15} className="mt-0.5 shrink-0 animate-spin text-blue-600" />
          ) : (
            <Flame size={15} className="mt-0.5 shrink-0 text-blue-600" />
          )}
          <span>
            <span className="block text-sm font-medium text-slate-900">Roast my resume</span>
            <span className="block text-xs text-slate-500">
              A brutally funny gut-check before you apply
            </span>
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={runRoast}
          disabled={step.kind === "loading"}
          title="Let AI roast your resume"
          className="flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {step.kind === "loading" ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Flame size={15} />
          )}
          AI Roast
        </button>
      )}

      {step.kind === "error" && (
        <div className="absolute right-0 top-full z-20 mt-2 w-72 rounded-md border border-red-200 bg-red-50 p-2.5 text-xs text-red-800 shadow-lg">
          {step.message}
        </div>
      )}

      {step.kind === "loading" && (
        <RoastLoadingModal onClose={() => setStep({ kind: "idle" })} />
      )}

      {step.kind === "review" && (
        <RoastModal result={step.result} onClose={() => setStep({ kind: "idle" })} />
      )}
    </div>
  );
}
