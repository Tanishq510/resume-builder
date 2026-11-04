"use client";

import { Check } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { accentColorPresets } from "@/lib/templates";
import { trackEvent } from "@/lib/analytics";

export function AccentColorPicker() {
  const templateId = useResumeStore((s) => s.templateId);
  const accentColor = useResumeStore((s) => s.accentColor);
  const setAccentColor = useResumeStore((s) => s.setAccentColor);
  const usesAccent = templateId === "modern" || templateId === "compact";

  return (
    <div className="mt-4 border-t border-slate-100 pt-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-700">
          Accent color
        </span>
        <span className="text-[11px] text-slate-400">
          {usesAccent
            ? "Used by this template"
            : "Modern & Compact only — Classic & Minimal stay monochrome"}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {accentColorPresets.map((color) => {
          const isSelected = color === accentColor;
          return (
            <button
              key={color}
              type="button"
              onClick={() => {
                setAccentColor(color);
                trackEvent("template_selected", {
                  template: templateId,
                  accent_color: color,
                });
              }}
              aria-pressed={isSelected}
              aria-label={`Use accent color ${color}`}
              title={color}
              className={`flex h-7 w-7 items-center justify-center rounded-full ring-offset-2 transition-shadow ${
                isSelected ? "ring-2 ring-slate-900" : "hover:ring-2 hover:ring-slate-300"
              }`}
              style={{ backgroundColor: color }}
            >
              {isSelected && <Check size={13} className="text-white" />}
            </button>
          );
        })}
        <label className="relative ml-1 flex h-7 w-7 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-slate-300 text-xs font-medium text-slate-400 hover:border-slate-400 hover:text-slate-600">
          <span className="pointer-events-none">+</span>
          <input
            type="color"
            value={accentColor}
            onChange={(e) => setAccentColor(e.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label="Choose a custom accent color"
          />
        </label>
      </div>
    </div>
  );
}
