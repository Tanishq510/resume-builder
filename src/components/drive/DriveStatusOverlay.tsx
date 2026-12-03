"use client";

import { createPortal } from "react-dom";
import { CircleCheck, CircleX, Loader2 } from "lucide-react";

export type DriveOverlayState =
  | { kind: "connecting" }
  | { kind: "uploading" }
  | { kind: "success"; webViewLink?: string }
  | { kind: "error"; message: string };

export function DriveStatusOverlay({
  state,
  onClose,
  onRetry,
}: {
  state: DriveOverlayState;
  onClose: () => void;
  onRetry: () => void;
}) {
  return createPortal(
    <div className="animate-overlay-fade fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <div className="animate-overlay-pop w-full max-w-xs rounded-xl bg-white p-6 text-center shadow-2xl">
        {(state.kind === "connecting" || state.kind === "uploading") && (
          <>
            <Loader2 size={28} className="mx-auto animate-spin text-slate-500" />
            <p className="mt-4 text-sm font-medium text-slate-900">
              {state.kind === "connecting"
                ? "Connecting to Google Drive…"
                : "Saving to Drive…"}
            </p>
            {state.kind === "connecting" && (
              <p className="mt-1 text-xs text-slate-500">
                You&apos;ll be redirected to Google, then back here
                automatically.
              </p>
            )}
          </>
        )}

        {state.kind === "success" && (
          <>
            <CircleCheck size={28} className="mx-auto text-emerald-500" />
            <p className="mt-4 text-sm font-medium text-slate-900">
              Saved to Drive
            </p>
            {state.webViewLink && (
              <a
                href={state.webViewLink}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-block text-xs text-slate-500 underline underline-offset-2"
              >
                Open in Google Drive
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="mt-5 w-full rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Done
            </button>
          </>
        )}

        {state.kind === "error" && (
          <>
            <CircleX size={28} className="mx-auto text-red-500" />
            <p className="mt-4 text-sm font-medium text-slate-900">
              Couldn&apos;t save to Drive
            </p>
            <p className="mt-1 text-xs text-slate-500">{state.message}</p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
              <button
                type="button"
                onClick={onRetry}
                className="flex-1 rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                Try again
              </button>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}
