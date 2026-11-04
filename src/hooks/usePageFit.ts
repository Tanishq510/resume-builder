"use client";

import { useEffect, useRef, useState } from "react";

// 96 CSS px per inch is the same conversion the preview's own
// `max-w-[8.5in]` already relies on, so a Letter page is 1056px tall in the
// same units `scrollHeight`/`contentRect.height` report.
export const PAGE_HEIGHT_PX = 11 * 96;

/** Measures a resume preview's rendered height via ResizeObserver and
 * estimates how many printed pages it would span, so the UI can warn before
 * a resume quietly spills onto a second page. */
export function usePageFit<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [heightPx, setHeightPx] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setHeightPx(entry.contentRect.height);
    });
    observer.observe(el);
    setHeightPx(el.scrollHeight);
    return () => observer.disconnect();
  }, []);

  const pageCount = heightPx > 0 ? Math.ceil(heightPx / PAGE_HEIGHT_PX) : 1;

  return { ref, pageCount, heightPx };
}
