"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Sparkles } from "lucide-react";
import { AiBuilderButton } from "@/components/AiBuilderButton";
import { AiEnhanceButton } from "@/components/AiEnhanceButton";
import { AiRoastButton } from "@/components/AiRoastButton";

/** One accent-colored entry point for all three AI tools, labeled by outcome
 * rather than by the backend route names (Builder/Enhance/Roast) a user has no
 * reason to know. The three button components stay mounted at all times — only
 * their menu-item row is hidden when closed — so collapsing the menu never
 * unmounts (and loses) whichever one has a request in flight or a modal open. */
export function AiToolsMenu() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
        <Sparkles size={15} />
        AI Tools
        <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <div
        role="menu"
        className={`absolute left-0 top-full z-20 mt-2 w-72 divide-y divide-slate-100 overflow-hidden rounded-md border border-slate-200 bg-white py-1 shadow-lg ${
          open ? "block" : "hidden"
        }`}
      >
        <AiBuilderButton asMenuItem onTriggered={() => setOpen(false)} />
        <AiEnhanceButton asMenuItem onTriggered={() => setOpen(false)} />
        <AiRoastButton asMenuItem onTriggered={() => setOpen(false)} />
      </div>
    </div>
  );
}
