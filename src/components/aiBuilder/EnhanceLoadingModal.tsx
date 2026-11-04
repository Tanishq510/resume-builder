"use client";

import { Sparkles } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { PipelineProgress } from "@/components/aiBuilder/PipelineProgress";

const ENHANCE_STEPS = [
  "Reading your resume",
  "Sharpening summary & bullets",
  "Fact-checking for accuracy",
  "Finalizing",
];

export function EnhanceLoadingModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal onClose={onClose} labelledBy="ai-enhance-loading-title" dismissible={false}>
      <div className="flex items-center gap-2">
        <Sparkles size={18} className="text-slate-900" />
        <h2 id="ai-enhance-loading-title" className="text-base font-semibold text-slate-900">
          AI resume builder
        </h2>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        Strengthening your resume — no job description needed for this one.
      </p>
      <PipelineProgress steps={ENHANCE_STEPS} />
    </Modal>
  );
}
