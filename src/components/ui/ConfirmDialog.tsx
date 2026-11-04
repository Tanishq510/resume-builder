"use client";

import { TriangleAlert } from "lucide-react";
import { Modal } from "@/components/ui/Modal";

/** Shared replacement for window.confirm() — same destructive-confirmation job,
 * but styled consistently with the rest of the app instead of an unstyled,
 * unbrandable native dialog. */
export function ConfirmDialog({
  title,
  body,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = true,
  onConfirm,
  onCancel,
}: {
  title: string;
  body: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal onClose={onCancel} labelledBy="confirm-dialog-title" maxWidthClassName="max-w-sm">
      <div className="flex items-start gap-3">
        {destructive && (
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
            <TriangleAlert size={16} />
          </span>
        )}
        <div>
          <h2 id="confirm-dialog-title" className="text-sm font-semibold text-slate-900">
            {title}
          </h2>
          <p className="mt-1 text-sm text-slate-500">{body}</p>
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className={`rounded-md px-3 py-2 text-sm font-medium text-white ${
            destructive ? "bg-red-600 hover:bg-red-700" : "bg-slate-900 hover:bg-slate-800"
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
