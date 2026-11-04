"use client";

import { FileEdit, Sparkles, Upload } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useResumeStore } from "@/store/resumeStore";
import { useOnboardingStore } from "@/store/onboardingStore";
import { trackEvent } from "@/lib/analytics";

const choices = [
  {
    key: "blank" as const,
    icon: FileEdit,
    title: "Start blank",
    body: "Fill in your own details from scratch.",
  },
  {
    key: "upload" as const,
    icon: Upload,
    title: "Upload my resume",
    body: "Import a PDF, DOCX, TXT, or MD and we'll prefill the form.",
  },
  {
    key: "sample" as const,
    icon: Sparkles,
    title: "Explore a sample first",
    body: "See a fully filled-out example before you commit to anything.",
  },
];

/** Shown on first visit instead of silently loading a stranger's resume into the
 * form. The old flow defaulted everyone into sampleResume and relied on a small
 * badge to signal it — easy to miss, and the badge disappeared the moment the
 * user typed anything, leaving fake content with no warning. */
export function FirstRunChoice({ onClose }: { onClose: () => void }) {
  const loadSample = useResumeStore((s) => s.loadSample);
  const requestImport = useOnboardingStore((s) => s.requestImport);

  const choose = (key: "blank" | "upload" | "sample") => {
    trackEvent("first_run_choice", { choice: key });
    if (key === "sample") loadSample();
    if (key === "upload") requestImport();
    onClose();
  };

  return (
    <Modal onClose={() => choose("blank")} labelledBy="first-run-title" maxWidthClassName="max-w-lg">
      <h2 id="first-run-title" className="text-lg font-semibold text-slate-900">
        Let&apos;s build your resume
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Free, ATS-friendly, no account. How do you want to start?
      </p>

      <div className="mt-5 grid gap-2.5">
        {choices.map(({ key, icon: Icon, title, body }) => (
          <button
            key={key}
            type="button"
            onClick={() => choose(key)}
            className="flex items-start gap-3 rounded-md border border-slate-200 p-3.5 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/50"
          >
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600">
              <Icon size={16} />
            </span>
            <span>
              <span className="block text-sm font-semibold text-slate-900">{title}</span>
              <span className="mt-0.5 block text-xs text-slate-500">{body}</span>
            </span>
          </button>
        ))}
      </div>
    </Modal>
  );
}
