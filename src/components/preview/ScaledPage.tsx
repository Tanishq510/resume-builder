"use client";

import { useEffect, useRef, useState } from "react";

// ResumePreview's natural width: 8.5in at 96dpi.
const PAGE_WIDTH_PX = 816;

/**
 * Shows a full-width ResumePreview shrunk to fit its box, so it looks like
 * the actual page at any screen size instead of reflowing into a narrow
 * column.
 *
 * crop: keep the box at one page's proportions and cut off the rest (for
 * thumbnails). Without it the box grows to the whole document's height.
 */
export function ScaledPage({
  children,
  crop = false,
  className = "",
}: {
  children: React.ReactNode;
  crop?: boolean;
  className?: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  const [pageHeight, setPageHeight] = useState(PAGE_WIDTH_PX * (11 / 8.5));

  useEffect(() => {
    const box = boxRef.current;
    const page = pageRef.current;
    if (!box || !page) return;
    const update = () => {
      setScale(box.clientWidth / PAGE_WIDTH_PX);
      setPageHeight(Math.max(page.scrollHeight, PAGE_WIDTH_PX * (11 / 8.5)));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);
    observer.observe(page);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={boxRef}
      className={`relative w-full overflow-hidden bg-white ${crop ? "aspect-[8.5/11]" : ""} ${className}`}
      style={crop ? undefined : { height: pageHeight * scale }}
    >
      <div
        ref={pageRef}
        className="absolute left-0 top-0 origin-top-left"
        style={{ width: PAGE_WIDTH_PX, transform: `scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  );
}
