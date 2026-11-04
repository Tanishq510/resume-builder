"use client";

import { useState } from "react";
import { Loader2, Wand2 } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { ReviewDiffModal } from "@/components/aiBuilder/ReviewDiffModal";
import { EnhanceLoadingModal } from "@/components/aiBuilder/EnhanceLoadingModal";
import { EnhanceResult } from "@/types/aiBuilder";

type Step =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "review"; result: EnhanceResult }
  | { kind: "error"; message: string };

export function AiEnhanceButton({
  asMenuItem = false,
  onTriggered,
}: {
  asMenuItem?: boolean;
  onTriggered?: () => void;
} = {}) {
  const resume = useResumeStore((s) => s.resume);
  const updatePersonalInfo = useResumeStore((s) => s.updatePersonalInfo);
  const updateExperience = useResumeStore((s) => s.updateExperience);
  const [step, setStep] = useState<Step>({ kind: "idle" });

  const flashError = (message: string) => {
    setStep({ kind: "error", message });
    window.setTimeout(() => setStep({ kind: "idle" }), 5000);
  };

  const runEnhance = async () => {
    onTriggered?.();
    setStep({ kind: "loading" });
    try {
      const res = await fetch("/api/ai-enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume }),
      });
      if (!res.ok) {
        throw new Error(
          "Couldn't reach the AI builder service. Make sure it's running locally on port 8000."
        );
      }
      const result: EnhanceResult = await res.json();
      setStep({ kind: "review", result });
    } catch (err) {
      flashError(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  const applyChanges = (
    accepted: { summary: boolean; experienceIds: Set<string> },
    result: EnhanceResult
  ) => {
    if (accepted.summary) {
      updatePersonalInfo({ summary: result.summary });
    }
    for (const entry of result.experience) {
      if (accepted.experienceIds.has(entry.id)) {
        updateExperience(entry.id, { bullets: entry.bullets });
      }
    }
    setStep({ kind: "idle" });
  };

  return (
    <div className="relative">
      {asMenuItem ? (
        <button
          type="button"
          role="menuitem"
          onClick={runEnhance}
          disabled={step.kind === "loading"}
          className="flex w-full items-start gap-2.5 px-3 py-2.5 text-left hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {step.kind === "loading" ? (
            <Loader2 size={15} className="mt-0.5 shrink-0 animate-spin text-blue-600" />
          ) : (
            <Wand2 size={15} className="mt-0.5 shrink-0 text-blue-600" />
          )}
          <span>
            <span className="block text-sm font-medium text-slate-900">Improve wording</span>
            <span className="block text-xs text-slate-500">
              Strengthen summary &amp; bullets, no job description needed
            </span>
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={runEnhance}
          disabled={step.kind === "loading"}
          title="Let AI strengthen the wording of your existing resume"
          className="flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {step.kind === "loading" ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Wand2 size={15} />
          )}
          AI Enhance
        </button>
      )}

      {step.kind === "error" && (
        <div className="absolute right-0 top-full z-20 mt-2 w-72 rounded-md border border-red-200 bg-red-50 p-2.5 text-xs text-red-800 shadow-lg">
          {step.message}
        </div>
      )}

      {step.kind === "loading" && (
        <EnhanceLoadingModal onClose={() => setStep({ kind: "idle" })} />
      )}

      {step.kind === "review" && (
        <ReviewDiffModal
          resume={resume}
          result={step.result}
          title="Review AI enhancements"
          onClose={() => setStep({ kind: "idle" })}
          onApply={(accepted) => applyChanges(accepted, step.result)}
        />
      )}
    </div>
  );
}
