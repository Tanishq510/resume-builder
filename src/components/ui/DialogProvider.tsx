"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

export interface PromptOptions {
  title: string;
  message?: string;
  label?: string;
  initialValue?: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

type DialogState =
  | { kind: "none" }
  | { kind: "confirm"; options: ConfirmOptions; resolve: (value: boolean) => void }
  | {
      kind: "prompt";
      options: PromptOptions;
      resolve: (value: string | null) => void;
    };

interface DialogContextValue {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  prompt: (options: PromptOptions) => Promise<string | null>;
}

const DialogContext = createContext<DialogContextValue | null>(null);

// A styled, promise-based replacement for window.confirm/prompt. Mounted once
// near the app root; any component calls useDialogs() to pop one open and
// await the result, instead of relying on the browser's native dialogs.
export function DialogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DialogState>({ kind: "none" });
  const [draft, setDraft] = useState("");

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setState({ kind: "confirm", options, resolve });
    });
  }, []);

  const prompt = useCallback((options: PromptOptions) => {
    setDraft(options.initialValue ?? "");
    return new Promise<string | null>((resolve) => {
      setState({ kind: "prompt", options, resolve });
    });
  }, []);

  function settle(result: boolean | string | null) {
    setState((current) => {
      if (current.kind === "confirm") current.resolve(Boolean(result));
      if (current.kind === "prompt")
        current.resolve(typeof result === "string" ? result : null);
      return { kind: "none" };
    });
  }

  const isOpen = state.kind !== "none";
  const title = state.kind !== "none" ? state.options.title : "";
  const message =
    state.kind === "confirm"
      ? state.options.message
      : state.kind === "prompt"
        ? state.options.message
        : undefined;
  const label = state.kind === "prompt" ? state.options.label : undefined;
  const confirmLabel =
    state.kind !== "none" ? state.options.confirmLabel ?? "Confirm" : "Confirm";
  const cancelLabel =
    state.kind !== "none" ? state.options.cancelLabel ?? "Cancel" : "Cancel";
  const danger = state.kind === "confirm" && Boolean(state.options.danger);

  return (
    <DialogContext.Provider value={{ confirm, prompt }}>
      {children}
      {isOpen && (
        <div
          className="animate-overlay-fade fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
          onClick={() => settle(state.kind === "prompt" ? null : false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-overlay-pop w-full max-w-sm rounded-xl bg-white p-5 shadow-2xl"
          >
            <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
            {message && (
              <p className="mt-2 text-sm text-slate-600">{message}</p>
            )}
            {state.kind === "prompt" && (
              <div className="mt-3">
                {label && (
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    {label}
                  </label>
                )}
                <input
                  autoFocus
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") settle(draft);
                    if (e.key === "Escape") settle(null);
                  }}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500"
                />
              </div>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => settle(state.kind === "prompt" ? null : false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={() => settle(state.kind === "prompt" ? draft : true)}
                className={`rounded-md px-3 py-2 text-sm font-medium text-white ${
                  danger
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-slate-900 hover:bg-slate-800"
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </DialogContext.Provider>
  );
}

export function useDialogs() {
  const ctx = useContext(DialogContext);
  if (!ctx) {
    throw new Error("useDialogs must be used within a DialogProvider");
  }
  return ctx;
}
