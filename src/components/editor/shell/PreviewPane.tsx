"use client";

import type { MouseEvent } from "react";
import { ChevronDown } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { useEditorUi } from "@/store/editorUiStore";
import { templateOptions } from "@/lib/templates";
import { ResumePreview } from "@/components/preview/ResumePreview";
import { ScaledPage } from "@/components/preview/ScaledPage";

/** The live page, at its real proportions, on any screen. */
export function PreviewPane() {
  const resume = useResumeStore((s) => s.resume);
  const templateId = useResumeStore((s) => s.templateId);
  const sectionOrder = useResumeStore((s) => s.sectionOrder);
  const headingOverrides = useResumeStore((s) => s.headingOverrides);
  const setTab = useEditorUi((s) => s.setTab);
  const focusField = useEditorUi((s) => s.focusField);
  const templateName = templateOptions.find((t) => t.id === templateId)?.name ?? "Template";

  // Click-to-edit: every line of the preview names the input it came from
  // (data-edit). Headings are left out: clicking one renames it in place.
  const openEditor = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("button, input, textarea, [contenteditable]")) return;
    const field = target.closest<HTMLElement>("[data-edit]")?.dataset.edit;
    if (field) focusField(field);
  };

  return (
    <section aria-label="Live preview" className="mx-auto w-full max-w-[720px]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setTab("design")}
          className="flex min-h-9 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 text-[13px] font-semibold text-ink hover:bg-slate-50"
        >
          {templateName} template <ChevronDown size={14} aria-hidden />
        </button>
        <span className="text-[13px] text-slate-600">
          <span className="[@media(pointer:coarse)]:hidden">Click</span>
          <span className="hidden [@media(pointer:coarse)]:inline">Tap</span> any line to edit it.
        </span>
      </div>
      {/* A pointer shortcut only: every field is also reachable from the Write tab. */}
      <div
        data-tour="preview"
        onClick={openEditor}
        className="resume-editable overflow-hidden rounded-sm shadow-[0_1px_2px_rgba(23,33,58,0.12),0_12px_32px_rgba(23,33,58,0.10)]">
        <ScaledPage>
          <ResumePreview
            resume={resume}
            templateId={templateId}
            sectionOrder={sectionOrder}
            headingOverrides={headingOverrides}
          />
        </ScaledPage>
      </div>
    </section>
  );
}
