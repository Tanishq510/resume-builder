"use client";

import { useState } from "react";
import { CircleCheck, ShieldCheck } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ResumeData } from "@/types/resume";
import { ResumeDraftResult } from "@/types/aiBuilder";

type ReviewResult = ResumeDraftResult & {
  matchScore?: number;
  missingKeywords?: string[];
  skillsSuggestions?: string[];
};

export function ReviewDiffModal({
  resume,
  result,
  title = "Review AI suggestions",
  onClose,
  onApply,
}: {
  resume: ResumeData;
  result: ReviewResult;
  title?: string;
  onClose: () => void;
  onApply: (accepted: { summary: boolean; experienceIds: Set<string> }) => void;
}) {
  const [acceptSummary, setAcceptSummary] = useState(true);
  const [acceptedExperienceIds, setAcceptedExperienceIds] = useState<Set<string>>(
    new Set(result.experience.map((e) => e.id))
  );

  const toggleExperience = (id: string) => {
    setAcceptedExperienceIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const originalSummary = resume.personalInfo.summary;
  const experienceById = new Map(resume.experience.map((e) => [e.id, e]));

  return (
    <Modal onClose={onClose} labelledBy="ai-review-title" maxWidthClassName="max-w-3xl">
      <div className="max-h-[75vh] overflow-y-auto pr-1">
        <h2 id="ai-review-title" className="text-base font-semibold text-slate-900">
          {title}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Nothing is saved yet. Uncheck anything you don&apos;t want, then apply.
        </p>

        {result.matchScore !== undefined && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-md bg-slate-50 p-3 text-sm">
            <span className="font-semibold text-slate-900">{result.matchScore}% match</span>
            {result.missingKeywords && result.missingKeywords.length > 0 && (
              <span className="text-slate-500">
                Missing from your resume: {result.missingKeywords.join(", ")}
              </span>
            )}
          </div>
        )}

        {result.notes.length > 0 ? (
          <div className="mt-3 rounded-md border border-emerald-200 bg-emerald-50 p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <ShieldCheck size={13} />
              Accuracy check — {result.notes.length} unsupported claim
              {result.notes.length === 1 ? "" : "s"} corrected before you saw this
            </div>
            <ul className="mt-1.5 space-y-1 text-xs text-emerald-800">
              {result.notes.map((note, i) => (
                <li key={i}>• {note}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="mt-3 flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 p-3 text-xs font-medium text-slate-600">
            <ShieldCheck size={13} className="text-emerald-600" />
            Accuracy check passed — nothing needed correcting
          </div>
        )}

        <div className="mt-4 rounded-md border border-slate-200 p-3">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-900">
            <input
              type="checkbox"
              checked={acceptSummary}
              onChange={(e) => setAcceptSummary(e.target.checked)}
            />
            Summary
          </label>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">Current</p>
              <p className="mt-1 text-sm text-slate-600">{originalSummary || "(empty)"}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">AI suggested</p>
              <p className="mt-1 text-sm text-slate-800">{result.summary}</p>
            </div>
          </div>
        </div>

        {result.experience.map((entry) => {
          const original = experienceById.get(entry.id);
          const accepted = acceptedExperienceIds.has(entry.id);
          return (
            <div key={entry.id} className="mt-4 rounded-md border border-slate-200 p-3">
              <label className="flex items-center gap-2 text-sm font-medium text-slate-900">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={() => toggleExperience(entry.id)}
                />
                {original?.role || "Experience"}
                {original?.company ? ` at ${original.company}` : ""}
              </label>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">Current</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-sm text-slate-600">
                    {(original?.bullets ?? []).map((bullet, i) => (
                      <li key={i}>{bullet}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">AI suggested</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-sm text-slate-800">
                    {entry.bullets.map((bullet, i) => (
                      <li key={i}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}

        {result.skillsSuggestions && result.skillsSuggestions.length > 0 && (
          <div className="mt-4 rounded-md border border-slate-200 p-3">
            <p className="text-sm font-medium text-slate-900">Skills worth surfacing</p>
            <p className="mt-0.5 text-xs text-slate-500">
              Informational only — add any of these yourself in the Skills section.
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {result.skillsSuggestions.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={() =>
              onApply({ summary: acceptSummary, experienceIds: acceptedExperienceIds })
            }
            className="flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            <CircleCheck size={15} />
            Apply selected changes
          </button>
        </div>
      </div>
    </Modal>
  );
}
