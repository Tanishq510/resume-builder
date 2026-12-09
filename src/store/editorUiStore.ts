import { create } from "zustand";

// Which editor tab and which Write section are open. Plain UI state: not
// persisted, so a fresh visit always starts on Write with every section
// closed: the list itself shows what's filled in and what isn't.
//
// "preview" only exists on phones (desktop always shows the preview beside
// the panel); on desktop it's shown as Write.
export type EditorTab = "write" | "design" | "improve" | "preview";

/** "personal" or a SectionId ("experience", "skills", …). */
export type WriteSectionKey = string;

interface EditorUiState {
  tab: EditorTab;
  openSection: WriteSectionKey | null;
  setTab: (tab: EditorTab) => void;
  /** Open one section (closing the others), or close it when it's open. */
  toggleSection: (key: WriteSectionKey) => void;
  /** Jump to a section from elsewhere (a score fix, the next-step row). */
  goToSection: (key: WriteSectionKey) => void;
}

export const useEditorUi = create<EditorUiState>((set) => ({
  tab: "write",
  openSection: null,
  setTab: (tab) => set({ tab }),
  toggleSection: (key) =>
    set((s) => ({ openSection: s.openSection === key ? null : key })),
  goToSection: (key) => {
    set({ tab: "write", openSection: key });
    // After the tab and section have rendered, bring the section into view.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        document
          .querySelector(`[data-section-key="${key}"]`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      })
    );
  },
}));
