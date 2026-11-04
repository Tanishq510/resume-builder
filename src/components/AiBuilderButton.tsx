"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { JobDescriptionModal } from "@/components/aiBuilder/JobDescriptionModal";
import { ReviewDiffModal } from "@/components/aiBuilder/ReviewDiffModal";
import { JobTailorResult } from "@/types/aiBuilder";

type Step =
  | { kind: "closed" }
  | { kind: "input"; jobDescription?: string; errorMessage?: string }
  | { kind: "loading"; jobDescription: string }
  | { kind: "review"; result: JobTailorResult };

export function AiBuilderButton({
  asMenuItem = false,
  onTriggered,
}: {
  asMenuItem?: boolean;
  onTriggered?: () => void;
} = {}) {
  const resume = useResumeStore((s) => s.resume);
  const updatePersonalInfo = useResumeStore((s) => s.updatePersonalInfo);
  const updateExperience = useResumeStore((s) => s.updateExperience);
  const [step, setStep] = useState<Step>({ kind: "closed" });

  const runTailor = async (jobDescription: string) => {
    setStep({ kind: "loading", jobDescription });
    try {
      const res = await fetch("/api/ai-builder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, jobDescription }),
      });
      if (!res.ok) {
        throw new Error(
          "Couldn't reach the AI builder service. Make sure it's running locally on port 8000."
        );
      }
      const result: JobTailorResult = await res.json();
      setStep({ kind: "review", result });
    } catch (err) {
      setStep({
        kind: "input",
        jobDescription,
        errorMessage: err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  };

  const applyChanges = (
    accepted: { summary: boolean; experienceIds: Set<string> },
    result: JobTailorResult
  ) => {
    if (accepted.summary) {
      updatePersonalInfo({ summary: result.summary });
    }
    for (const entry of result.experience) {
      if (accepted.experienceIds.has(entry.id)) {
        updateExperience(entry.id, { bullets: entry.bullets });
      }
    }
    setStep({ kind: "closed" });
  };

  const open = () => {
    onTriggered?.();
    setStep({ kind: "input" });
  };

  return (
    <>
      {asMenuItem ? (
        <button
          type="button"
          role="menuitem"
          onClick={open}
          className="flex w-full items-start gap-2.5 px-3 py-2.5 text-left hover:bg-slate-50"
        >
          <Sparkles size={15} className="mt-0.5 shrink-0 text-blue-600" />
          <span>
            <span className="block text-sm font-medium text-slate-900">Tailor to a job</span>
            <span className="block text-xs text-slate-500">
              Paste a job description, get a tailored rewrite
            </span>
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={open}
          title="Tailor your resume to a job description using AI"
          className="flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <Sparkles size={15} />
          AI Builder
        </button>
      )}

      {step.kind === "input" && (
        <JobDescriptionModal
          onClose={() => setStep({ kind: "closed" })}
          onSubmit={runTailor}
          initialValue={step.jobDescription}
          errorMessage={step.errorMessage}
        />
      )}

      {step.kind === "loading" && (
        <JobDescriptionModal
          onClose={() => setStep({ kind: "closed" })}
          onSubmit={runTailor}
          initialValue={step.jobDescription}
          loading
        />
      )}

      {step.kind === "review" && (
        <ReviewDiffModal
          resume={resume}
          result={step.result}
          onClose={() => setStep({ kind: "closed" })}
          onApply={(accepted) => applyChanges(accepted, step.result)}
        />
      )}
    </>
  );
}
