"use client";

import { ScaledPage } from "@/components/preview/ScaledPage";
import { ResumePreview } from "@/components/preview/ResumePreview";
import { sampleResume } from "@/lib/sampleData";
import { defaultSectionOrder } from "@/lib/sections";
import type { TemplateId } from "@/lib/templates";

/** A real page of the template, filled with the sample resume, shrunk to fit. */
export function TemplateThumb({
  templateId,
  crop = true,
  className = "",
}: {
  templateId: TemplateId;
  crop?: boolean;
  className?: string;
}) {
  return (
    <ScaledPage crop={crop} className={className}>
      <ResumePreview
        resume={sampleResume}
        templateId={templateId}
        sectionOrder={defaultSectionOrder}
        headingOverrides={{}}
        readOnly
        elementId={null}
      />
    </ScaledPage>
  );
}
