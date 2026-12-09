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
  /**
   * Jump to one input from a click on the preview. `field` is the
   * preview's data-edit value ("experience.<id>.bullet.2"); the matching
   * input carries the same string as data-field. Opens the section, brings
   * the input to the middle of the screen, focuses it and flashes it.
   */
  focusField: (field: string) => void;
}

const FLASH_MS = 1600;

/** Wait for React to render the section, then find the input. */
function whenRendered(field: string, run: (el: HTMLElement) => void, triesLeft = 12) {
  requestAnimationFrame(() => {
    const el = document.querySelector<HTMLElement>(`[data-field="${CSS.escape(field)}"]`);
    if (el) run(el);
    else if (triesLeft > 0) whenRendered(field, run, triesLeft - 1);
  });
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
  focusField: (field) => {
    const section = field.split(".")[0];
    set({ tab: "write", openSection: section });
    whenRendered(field, (el) => {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      el.focus({ preventScroll: true });
      // Caret at the end, ready to keep typing.
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
        const end = el.value.length;
        try {
          el.setSelectionRange(end, end);
        } catch {
          // Some input types (email) don't support selection ranges.
        }
      }
      el.classList.remove("field-flash");
      void el.offsetWidth; // restart the animation on a repeat click
      el.classList.add("field-flash");
      window.setTimeout(() => el.classList.remove("field-flash"), FLASH_MS);
    });
  },
}));
