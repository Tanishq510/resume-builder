"use client";

import { Trash2 } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { useDialogs } from "@/components/ui/DialogProvider";

/** "Clear this resume", kept at the bottom of Write, away from everyday actions. */
export function ClearResumeButton() {
  const clearAll = useResumeStore((s) => s.clearAll);
  const { confirm } = useDialogs();

  async function handleClear() {
    if (
      await confirm({
        title: "Clear this resume?",
        message: "Every section will be emptied. This can't be undone.",
        confirmLabel: "Clear resume",
        danger: true,
      })
    ) {
      clearAll();
    }
  }

  return (
    <button
      type="button"
      onClick={handleClear}
      className="mx-auto flex min-h-11 items-center gap-2 rounded-lg px-3 text-[13px] font-medium text-graphite hover:bg-white hover:text-red-700"
    >
      <Trash2 size={14} aria-hidden /> Clear this resume
    </button>
  );
}
