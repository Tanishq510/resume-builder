"use client";

import { createPortal } from "react-dom";
import { Loader2 } from "lucide-react";

// A branded full-screen transition shown during the brief moments around an
// auth redirect (signing out, heading to Google) so there's no dead gap
// between clicking a button and something actually happening on screen.
export function AuthTransitionOverlay({ message }: { message: string }) {
  return createPortal(
    <div className="animate-overlay-fade fixed inset-0 z-[70] flex flex-col items-center justify-center gap-3 bg-white">
      <Loader2 size={28} className="animate-spin text-slate-400" />
      <p className="text-sm text-slate-500">{message}</p>
    </div>,
    document.body
  );
}
