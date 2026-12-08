import { useResumeStore, type CloudResumeRow } from "@/store/resumeStore";
import { createResume } from "@/lib/cloud/resumeApi";

// The save currently in progress, and the last draft this page turned into a
// cloud resume. Several things can try to save the same draft at almost the
// same moment right after sign-in (the Sync button finishing its pending
// save, CloudImportPrompt, a fast double tap), and before this guard each of
// them inserted its own row. Now concurrent callers share one insert, and a
// caller arriving after it finished gets the same row back.
let inFlight: Promise<CloudResumeRow> | null = null;
let lastSaved: CloudResumeRow | null = null;

// Creates a cloud resume from whatever is currently in the store (the
// anonymous local draft, or a sample that's been edited) and switches the
// store into cloud mode for it. Shared by every path that can turn the
// current draft into a saved resume: the post-sign-in save in
// CloudImportPrompt and the explicit "Sync" button in the editor.
export function saveDraftToCloud(): Promise<CloudResumeRow> {
  const state = useResumeStore.getState();
  if (lastSaved && state.activeResumeId === lastSaved.id) {
    return Promise.resolve(lastSaved);
  }
  if (inFlight) return inFlight;
  // The same draft was already saved during this visit but the editor has
  // since dropped back to local mode (e.g. a navigation without ?resumeId).
  // Reopen that resume instead of inserting an identical second copy.
  if (
    lastSaved &&
    !state.activeResumeId &&
    JSON.stringify(state.resume) === JSON.stringify(lastSaved.data)
  ) {
    state.loadCloudResume(lastSaved);
    return Promise.resolve(lastSaved);
  }

  inFlight = (async () => {
    const row = await createResume({
      title: state.resume.personalInfo.fullName
        ? `${state.resume.personalInfo.fullName}'s Resume`
        : "Untitled Resume",
      templateId: state.templateId,
      sectionOrder: state.sectionOrder,
      headingOverrides: state.headingOverrides,
      data: state.resume,
    });
    useResumeStore.getState().loadCloudResume(row);
    lastSaved = row;
    return row;
  })();

  const current = inFlight;
  current.then(
    () => {
      if (inFlight === current) inFlight = null;
    },
    () => {
      if (inFlight === current) inFlight = null;
    }
  );
  return current;
}

// Whether a save of the current draft is already under way.
export function isDraftSaveInFlight(): boolean {
  return inFlight !== null;
}
