"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const noopSubscribe = () => () => {};

/** True once hydrated on the client; false during SSR — avoids a hydration mismatch on createPortal. */
function useIsClient() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({
  onClose,
  labelledBy,
  children,
  maxWidthClassName = "max-w-md",
  dismissible = true,
}: {
  onClose: () => void;
  labelledBy?: string;
  children: React.ReactNode;
  maxWidthClassName?: string;
  /** Set false for modals backing an in-flight async action (e.g. an AI request)
   * that keeps running after the modal disappears — closing early just hides the
   * surprise, it doesn't cancel the work, so the backdrop/Escape are disabled. */
  dismissible?: boolean;
}) {
  const isClient = useIsClient();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (dismissible) onClose();
        return;
      }
      if (e.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) {
        e.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (e.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (active === last || !dialog.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, dismissible]);

  // Move focus into the dialog on open, and restore it to whatever triggered
  // the modal on close — otherwise focus silently drops back to <body>.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    const focusable = dialog?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
    (focusable ?? dialog)?.focus();

    return () => {
      previouslyFocused?.focus?.();
    };
  }, []);

  if (!isClient) return null;

  // Portal to document.body: a fixed-position modal rendered in place would
  // otherwise get boxed in by any ancestor with backdrop-filter/filter/transform
  // (e.g. the Toolbar header's backdrop-blur), which creates its own containing
  // block for fixed descendants.
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={dismissible ? onClose : undefined}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidthClassName} rounded-lg bg-white p-6 shadow-xl outline-none`}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}
