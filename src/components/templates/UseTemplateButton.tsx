"use client";

import { Loader2 } from "lucide-react";
import type { TemplateId } from "@/lib/templates";
import { useApplyLayout } from "./useApplyLayout";

export function UseTemplateButton({
  templateId,
  from,
  label = "Use this template",
  className = "",
}: {
  templateId: TemplateId;
  from: string;
  label?: string;
  className?: string;
}) {
  const { apply, busyId } = useApplyLayout();
  const busy = busyId === templateId;
  return (
    <button
      type="button"
      onClick={() => void apply(templateId, from)}
      disabled={busy}
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-6 py-3.5 text-base font-semibold text-white transition hover:-translate-y-px hover:bg-ink-soft active:translate-y-0 active:scale-[0.99] disabled:opacity-70 ${className}`}
    >
      {busy && <Loader2 size={18} className="animate-spin" aria-hidden />}
      {label}
    </button>
  );
}
