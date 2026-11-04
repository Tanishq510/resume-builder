import { create } from "zustand";

export type OnboardingStage = "firstRun" | "overview" | "tour" | null;

interface OnboardingStore {
  stage: OnboardingStage;
  openFirstRun: () => void;
  openOverview: () => void;
  openTour: () => void;
  close: () => void;

  /** Set by FirstRunChoice's "Upload" option, consumed by ImportResumeButton
   * to open its (otherwise hidden) file picker from outside its own component. */
  importRequested: boolean;
  requestImport: () => void;
  clearImportRequest: () => void;
}

export const useOnboardingStore = create<OnboardingStore>((set) => ({
  stage: null,
  openFirstRun: () => set({ stage: "firstRun" }),
  openOverview: () => set({ stage: "overview" }),
  openTour: () => set({ stage: "tour" }),
  close: () => set({ stage: null }),

  importRequested: false,
  requestImport: () => set({ importRequested: true }),
  clearImportRequest: () => set({ importRequested: false }),
}));
