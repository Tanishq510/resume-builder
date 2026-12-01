import { useEffect } from "react";
import { useResumeStore } from "@/store/resumeStore";
import { updateResume } from "@/lib/cloud/resumeApi";

const AUTOSAVE_DEBOUNCE_MS = 1500;

// Debounced autosave for the resume currently open in cloud mode. Only
// active while `activeResumeId` is set; a no-op for the anonymous/local
// editing path.
export function useCloudAutosave() {
  const activeResumeId = useResumeStore((state) => state.activeResumeId);

  useEffect(() => {
    if (!activeResumeId) return;

    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    // Plain (state, prevState) subscribe — deliberately not using a
    // selector, so this can compare references itself and ignore
    // syncStatus-only updates. Without that check, setSyncStatus("saving")
    // below would itself notify this listener and re-arm the timer forever.
    const unsubscribe = useResumeStore.subscribe((state, prevState) => {
      if (state.activeResumeId !== activeResumeId) return;
      const editableFieldsChanged =
        state.resume !== prevState.resume ||
        state.templateId !== prevState.templateId ||
        state.sectionOrder !== prevState.sectionOrder ||
        state.headingOverrides !== prevState.headingOverrides;
      if (!editableFieldsChanged) return;

      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(async () => {
        const current = useResumeStore.getState();
        if (current.activeResumeId !== activeResumeId) return;

        current.setSyncStatus("saving");
        try {
          await updateResume(activeResumeId, {
            data: current.resume,
            templateId: current.templateId,
            sectionOrder: current.sectionOrder,
            headingOverrides: current.headingOverrides,
          });
          if (useResumeStore.getState().activeResumeId === activeResumeId) {
            useResumeStore.getState().setSyncStatus("saved");
          }
        } catch {
          if (useResumeStore.getState().activeResumeId === activeResumeId) {
            useResumeStore.getState().setSyncStatus("error");
          }
        }
      }, AUTOSAVE_DEBOUNCE_MS);
    });

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      unsubscribe();
    };
  }, [activeResumeId]);
}
