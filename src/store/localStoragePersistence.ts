// A mode-switching localStorage adapter for the resume store's persist
// middleware. While editing a cloud resume ("disabled" mode), writes to the
// anonymous draft's localStorage key must be suppressed so cloud edits never
// clobber the local draft a signed-out visitor might come back to later.
export type PersistenceMode = "local" | "disabled";

let mode: PersistenceMode = "local";

export function setPersistenceMode(next: PersistenceMode) {
  mode = next;
}

export function getPersistenceMode() {
  return mode;
}

export const conditionalStorage = {
  getItem: (name: string) =>
    typeof window === "undefined" ? null : window.localStorage.getItem(name),
  setItem: (name: string, value: string) => {
    if (mode === "local" && typeof window !== "undefined") {
      window.localStorage.setItem(name, value);
    }
    // mode === "disabled": no-op, intentionally.
  },
  removeItem: (name: string) => {
    if (typeof window !== "undefined") window.localStorage.removeItem(name);
  },
};
