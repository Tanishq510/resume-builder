import { useResumeStore, type CloudResumeRow } from "@/store/resumeStore";
import { createResume } from "@/lib/cloud/resumeApi";

// Creates a cloud resume from whatever is currently in the store (the
// anonymous local draft, or a sample that's been edited) and switches the
// store into cloud mode for it. Shared by every path that can turn the
// current draft into a saved resume: the one-time CloudImportPrompt shown
// after signing in some other way, and the explicit "Save to account"
// button in the editor.
export async function saveDraftToCloud(): Promise<CloudResumeRow> {
  const state = useResumeStore.getState();
  const row = await createResume({
    title: state.resume.personalInfo.fullName
      ? `${state.resume.personalInfo.fullName}'s Resume`
      : "Untitled Resume",
    templateId: state.templateId,
    sectionOrder: state.sectionOrder,
    headingOverrides: state.headingOverrides,
    data: state.resume,
  });
  state.loadCloudResume(row);
  return row;
}
