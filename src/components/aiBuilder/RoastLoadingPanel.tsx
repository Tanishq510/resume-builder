"use client";

import { useEffect, useState } from "react";
import { Flame } from "lucide-react";

const CAPTIONS = [
  "Reading your resume…",
  "Cross-referencing buzzwords with reality…",
  "Finding the nicest way to say this…",
  "Sharpening the delivery…",
  "Calibrating the savagery meter…",
  "Almost done roasting…",
];
const CAPTION_MS = 1500;
const TOTAL_MS = CAPTIONS.length * CAPTION_MS;

/** Roast has no graph and no stages to show, so the wait leans into the feature's
 * comedic tone instead — rotating captions and the same savagery meter the result
 * screen shows for real, just "charging up". */
export function RoastLoadingPanel() {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setElapsed((e) => (e + 100) % TOTAL_MS), 100);
    return () => window.clearInterval(id);
  }, []);

  const captionIndex = Math.floor(elapsed / CAPTION_MS) % CAPTIONS.length;
  const lit = Math.min(10, Math.floor((elapsed / TOTAL_MS) * 11));
  // Fade the caption in for the first stretch of its slot — derived from elapsed
  // rather than a second effect, so there's no extra state to synchronize.
  const fading = elapsed % CAPTION_MS < 180;

  return (
    <div className="mt-2 flex flex-col items-center py-2">
      <div className="roast-flame-wrap relative h-16 w-16">
        <Flame
          size={64}
          fill="currentColor"
          className="roast-flame-outer absolute inset-0 text-orange-600"
        />
        <Flame
          size={32}
          fill="currentColor"
          className="roast-flame-inner absolute inset-0 m-auto text-orange-400"
        />
      </div>
      <p
        className={`mt-3 h-5 text-center text-[13.5px] text-slate-500 transition-opacity duration-200 ${
          fading ? "opacity-0" : "opacity-100"
        }`}
      >
        {CAPTIONS[captionIndex]}
      </p>
      <div className="mt-3.5 flex gap-0.5">
        {Array.from({ length: 10 }, (_, i) => (
          <Flame
            key={i}
            size={13}
            fill="currentColor"
            className={i < lit ? "text-orange-500" : "text-slate-200"}
          />
        ))}
      </div>
    </div>
  );
}
