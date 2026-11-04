"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { PipelineProgress } from "@/components/aiBuilder/PipelineProgress";

const MIN_LENGTH = 50;

const TAILOR_STEPS = [
  "Reading the job description",
  "Finding keyword gaps",
  "Rewriting summary, bullets & skills",
  "Fact-checking for accuracy",
  "Finalizing your tailored resume",
];

export function JobDescriptionModal({
  onClose,
  onSubmit,
  loading = false,
  initialValue = "",
  errorMessage,
}: {
  onClose: () => void;
  onSubmit: (jobDescription: string) => void;
  loading?: boolean;
  initialValue?: string;
  errorMessage?: string;
}) {
  const [value, setValue] = useState(initialValue);
  const tooShort = value.trim().length < MIN_LENGTH;

  return (
    <Modal onClose={onClose} labelledBy="ai-builder-title" dismissible={!loading}>
      <div className="flex items-center gap-2">
        <Sparkles size={18} className="text-slate-900" />
        <h2 id="ai-builder-title" className="text-base font-semibold text-slate-900">
          AI resume builder
        </h2>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        Paste the job description below. AI will tailor your summary, bullets, and
        skills to it — you review every change before anything is saved.
      </p>

      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={loading}
        rows={10}
        placeholder="Paste the full job description here..."
        className="mt-4 w-full resize-none rounded-md border border-slate-300 p-3 text-sm text-slate-800 focus:border-slate-500 focus:outline-none disabled:opacity-60"
      />

      {loading && <PipelineProgress steps={TAILOR_STEPS} />}

      {errorMessage && <p className="mt-2 text-sm text-red-600">{errorMessage}</p>}

      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => onSubmit(value.trim())}
          disabled={loading || tooShort}
          className="flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Tailoring..." : "Tailor my resume"}
        </button>
      </div>
    </Modal>
  );
}
