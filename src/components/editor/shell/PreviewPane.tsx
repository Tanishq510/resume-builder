"use client";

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
  const templateName = templateOptions.find((t) => t.id === templateId)?.name ?? "Template";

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
        <span className="text-[13px] text-slate-600">What you see is what an ATS reads.</span>
      </div>
      <div data-tour="preview" className="overflow-hidden rounded-sm shadow-[0_1px_2px_rgba(23,33,58,0.12),0_12px_32px_rgba(23,33,58,0.10)]">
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
