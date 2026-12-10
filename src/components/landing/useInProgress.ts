"use client";

import { useSyncExternalStore } from "react";
import { useResumeStore } from "@/store/resumeStore";
import { isResumeNonEmpty } from "@/lib/resumeContent";

// "" = nothing in progress, "local" = a browser draft, otherwise a cloud
// resume id. A string keeps the snapshot stable between renders, and the
// server snapshot ("") keeps hydration consistent; the real answer arrives
// right after.
function snapshot() {
  const s = useResumeStore.getState();
  if (s.activeResumeId) return s.activeResumeId;
  return !s.isSamplePreview && isResumeNonEmpty(s.resume) ? "local" : "";
}

/** The resume a returning visitor was working on, if any. */
export function useInProgressResume(): { resumeId: string | null } | null {
  const key = useSyncExternalStore(useResumeStore.subscribe, snapshot, () => "");
  if (!key) return null;
  return { resumeId: key === "local" ? null : key };
}

function subscribeMotion(onChange: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}
