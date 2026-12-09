"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  finishNavigation,
  getNavProgress,
  getServerNavProgress,
  startNavigation,
  subscribeNavProgress,
} from "@/lib/navigation/progress";
import { FullPageLoader } from "@/components/ui/FullPageLoader";

// After this long with the old page still up, cover it with a loading
// screen. Quick hops (prefetched pages) finish well before and only flash
// the thin bar, so they don't strobe a white screen.
const OVERLAY_DELAY_MS = 400;
// Never leave the indicator up forever if a navigation silently dies.
const SAFETY_TIMEOUT_MS = 20_000;

/**
 * App-wide feedback for "I tapped something and a new page is coming":
 * a thin progress bar right away, then a full loading screen if the new
 * page takes more than a moment. Mounted once in the root layout (inside a
 * Suspense boundary, since it reads useSearchParams).
 *
 * Starts on any tapped same-site link, or a useNavigate() push. Ends as soon
 * as the URL changes, at which point the new page or its loading.tsx is on
 * screen.
 */
export function NavigationFeedback() {
  const nav = useSyncExternalStore(
    subscribeNavProgress,
    getNavProgress,
    getServerNavProgress
  );
  const pathname = usePathname();
  const search = useSearchParams().toString();
  // Which navigation (by start time) has waited long enough for the overlay.
  const [overlayFor, setOverlayFor] = useState<number | null>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return; // new tab / window: this page isn't going anywhere
      }
      const anchor = (e.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download") || "noProgress" in anchor.dataset) {
        return;
      }
      const raw = anchor.getAttribute("href") ?? "";
      if (raw.startsWith("#") || /^(mailto|tel):/i.test(raw)) return;
      // Same-page links and other sites are ignored inside startNavigation.
      startNavigation(anchor.href);
    }
    function onPageShow(e: PageTransitionEvent) {
      // Restored from the back/forward cache (e.g. Back from Google sign-in
      // or the payment page): whatever we were waiting for isn't coming.
      if (e.persisted) finishNavigation();
    }
    document.addEventListener("click", onClick);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  // The URL changed: the new page (or its loading screen) is showing.
  useEffect(() => {
    finishNavigation();
  }, [pathname, search]);

  useEffect(() => {
    if (!nav.pending) return;
    const startedAt = nav.startedAt;
    const overlay = setTimeout(() => setOverlayFor(startedAt), OVERLAY_DELAY_MS);
    const safety = setTimeout(finishNavigation, SAFETY_TIMEOUT_MS);
    return () => {
      clearTimeout(overlay);
      clearTimeout(safety);
    };
  }, [nav.pending, nav.startedAt]);

  const showOverlay = nav.pending && overlayFor === nav.startedAt;

  return (
    <>
      <div
        aria-hidden
        className={`pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px] ${
          nav.pending
            ? "opacity-100"
            : "opacity-0 transition-opacity delay-150 duration-300"
        }`}
      >
        <div
          key={nav.startedAt}
          className={`h-full bg-slate-900 ${
            nav.pending ? "animate-nav-progress" : "w-full transition-[width] duration-150"
          }`}
        />
      </div>
      {showOverlay && (
        <FullPageLoader message={nav.label ?? "Loading…"} zIndex="z-[90]" />
      )}
    </>
  );
}
