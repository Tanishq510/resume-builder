"use client";

import { useEffect, useState } from "react";
import { useNavigate } from "@/components/nav/useNavigate";
import { Loader2, X } from "lucide-react";
import { getResume, createResume } from "@/lib/cloud/resumeApi";
import { ResumePreview } from "@/components/preview/ResumePreview";
import type { CloudResumeRow } from "@/store/resumeStore";
import { builderHref } from "@/lib/routes";

export function ResumePreviewModal({
  resumeId,
  onClose,
}: {
  resumeId: string;
  onClose: () => void;
}) {
  const [row, setRow] = useState<CloudResumeRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [duplicating, setDuplicating] = useState(false);
  const [navigating, setNavigating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    getResume(resumeId).then((result) => {
      if (cancelled) return;
      setRow(result);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [resumeId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function handleEdit() {
    setNavigating(true);
    navigate(builderHref(resumeId));
  }

  async function handleDuplicateAndEdit() {
    if (!row) return;
    setDuplicating(true);
    try {
      const copy = await createResume({
        title: `${row.title} (Copy)`,
        templateId: row.template_id,
        sectionOrder: row.section_order,
        headingOverrides: row.heading_overrides,
        data: row.data,
      });
      // Stays "Duplicating…" until the editor takes over (no reset on success).
      navigate(builderHref(copy.id), { label: "Opening your copy…" });
    } catch {
      setDuplicating(false);
    }
  }

  return (
    <div
      className="animate-overlay-fade fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-overlay-pop flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/40 bg-white/85 shadow-2xl backdrop-blur-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200/70 px-5 py-3">
          <h2 className="truncate text-sm font-semibold text-slate-900">
            {row?.title ?? "Resume preview"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200/60"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-100/60 p-5">
          {loading ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500">
              Loading…
            </div>
          ) : !row ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500">
              Couldn&apos;t load this resume.
            </div>
          ) : (
            <div className="rounded-lg bg-white p-4 shadow-sm">
              <ResumePreview
                resume={row.data}
                templateId={row.template_id}
                sectionOrder={row.section_order}
                headingOverrides={row.heading_overrides}
                readOnly
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200/70 bg-white/60 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleDuplicateAndEdit}
            disabled={!row || duplicating || navigating}
            className="flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {duplicating && <Loader2 size={14} className="animate-spin" />}
            {duplicating ? "Duplicating…" : "Save as new copy"}
          </button>
          <button
            type="button"
            onClick={handleEdit}
            disabled={!row || duplicating || navigating}
            className="flex items-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {navigating && <Loader2 size={14} className="animate-spin" />}
            {navigating ? "Opening…" : "Edit this resume"}
          </button>
        </div>
      </div>
    </div>
  );
}
