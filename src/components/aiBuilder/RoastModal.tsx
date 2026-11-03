"use client";

import { Flame } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { RoastResult } from "@/types/aiBuilder";

export function RoastModal({
  result,
  onClose,
}: {
  result: RoastResult;
  onClose: () => void;
}) {
  return (
    <Modal onClose={onClose} labelledBy="ai-roast-title" maxWidthClassName="max-w-lg">
      <div className="max-h-[75vh] overflow-y-auto pr-1">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase text-orange-600">
          <Flame size={13} />
          AI Roast
        </div>
        <h2 id="ai-roast-title" className="mt-1 text-base font-semibold text-slate-900">
          {result.headline}
        </h2>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
          Savagery:
          <span className="flex items-center gap-0.5">
            {Array.from({ length: 10 }, (_, i) => (
              <Flame
                key={i}
                size={12}
                className={i < result.savagery ? "text-orange-500" : "text-slate-200"}
                fill="currentColor"
              />
            ))}
          </span>
        </div>

        <ul className="mt-4 space-y-2 text-sm text-slate-800">
          {result.roastLines.map((line, i) => (
            <li key={i} className="rounded-md bg-slate-50 p-3">
              {line}
            </li>
          ))}
        </ul>

        <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
          <p className="text-xs font-semibold uppercase text-emerald-700">Silver lining</p>
          <p className="mt-1">{result.silverLining}</p>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
}
