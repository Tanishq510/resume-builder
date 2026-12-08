"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { startNavigation } from "@/lib/navigation/progress";

/**
 * router.push / router.replace that also shows the app-wide navigation
 * indicator, so a button that navigates after some async work never leaves
 * the old screen sitting there with no feedback.
 */
export function useNavigate() {
  const router = useRouter();
  return useCallback(
    (href: string, options?: { replace?: boolean; label?: string }) => {
      startNavigation(href, options?.label);
      if (options?.replace) router.replace(href);
      else router.push(href);
    },
    [router]
  );
}
