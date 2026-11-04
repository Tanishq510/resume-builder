"use client";

import { Flame } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { RoastLoadingPanel } from "@/components/aiBuilder/RoastLoadingPanel";

export function RoastLoadingModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal
      onClose={onClose}
      labelledBy="ai-roast-loading-title"
      maxWidthClassName="max-w-lg"
      dismissible={false}
    >
      <div className="flex items-center gap-1.5 text-xs font-semibold uppercase text-orange-600">
        <Flame size={13} />
        AI Roast
      </div>
      <h2 id="ai-roast-loading-title" className="mt-1 text-base font-semibold text-slate-900">
        Reading your resume. This might sting.
      </h2>
      <RoastLoadingPanel />
    </Modal>
  );
}
