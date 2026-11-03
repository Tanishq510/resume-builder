"use client";

import { useEffect, useSyncExternalStore } from "react";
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

export function Modal({
  onClose,
  labelledBy,
  children,
  maxWidthClassName = "max-w-md",
}: {
  onClose: () => void;
  labelledBy?: string;
  children: React.ReactNode;
  maxWidthClassName?: string;
}) {
  const isClient = useIsClient();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!isClient) return null;

  // Portal to document.body: a fixed-position modal rendered in place would
  // otherwise get boxed in by any ancestor with backdrop-filter/filter/transform
  // (e.g. the Toolbar header's backdrop-blur), which creates its own containing
  // block for fixed descendants.
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidthClassName} rounded-lg bg-white p-6 shadow-xl`}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}
