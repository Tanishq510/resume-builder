"use client";

import { useCallback, useState } from "react";
import { useNavigate } from "@/components/nav/useNavigate";
import { useResumeStore } from "@/store/resumeStore";
import { updateResume } from "@/lib/cloud/resumeApi";
import { builderHref } from "@/lib/routes";
import { trackEvent } from "@/lib/analytics";
import type { TemplateId } from "@/lib/templates";

/**
 * "Use this template": switch the resume in the builder to this layout and
 * open it. The content is never touched — only the look changes — so there
 * is nothing to confirm. A cloud resume is saved first, because the builder
 * re-reads it from the server when it opens.
 */
export function useApplyLayout() {
  const navigate = useNavigate();
  const [busyId, setBusyId] = useState<TemplateId | null>(null);

  const apply = useCallback(
    async (templateId: TemplateId, from: string) => {
      setBusyId(templateId);
      const store = useResumeStore.getState();
      store.setTemplateId(templateId);
      trackEvent("template_used", { template: templateId, mode: "layout", from });

      const resumeId = store.activeResumeId;
      if (resumeId) {
        const s = useResumeStore.getState();
        try {
          await updateResume(resumeId, {
            data: s.resume,
            templateId: s.templateId,
            sectionOrder: s.sectionOrder,
            headingOverrides: s.headingOverrides,
          });
        } catch {
          // The builder's autosave retries on the next edit.
        }
      }
      navigate(builderHref(resumeId), { label: "Opening the builder with your template…" });
    },
    [navigate]
  );

  return { apply, busyId };
}
