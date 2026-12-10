// A tiny app-wide "a page is on its way" flag.
//
// Next.js only shows a route's loading.tsx once the navigation has started
// rendering on the client. Before that (while the middleware checks the
// Supabase session and the server renders a dynamic page like /pricing or
// /dashboard) the old screen just sits there looking frozen. Anything that
// starts a navigation — a tapped link (see NavigationFeedback) or a
// programmatic push (see useNavigate) — flips this flag, and
// NavigationFeedback draws a progress bar and, if it's taking a moment, a
// loading screen until the URL actually changes.

export interface NavProgressState {
  pending: boolean;
  /** What to tell the person while they wait, e.g. "Opening plans…". */
  label: string | null;
  /** Destination path + search, used to ignore "navigations" to where we already are. */
  target: string | null;
  startedAt: number;
}

const IDLE: NavProgressState = { pending: false, label: null, target: null, startedAt: 0 };

let state: NavProgressState = IDLE;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeNavProgress(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getNavProgress(): NavProgressState {
  return state;
}

export function getServerNavProgress(): NavProgressState {
  return IDLE;
}

/** Same-origin path + search of an href, or null for other sites. */
export function toLocalTarget(href: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return null;
    return url.pathname + url.search;
  } catch {
    return null;
  }
}

function currentTarget(): string {
  return window.location.pathname + window.location.search;
}

/** Friendly wording for where someone is headed. */
export function labelForTarget(target: string): string {
  const path = target.split("?")[0];
  if (path === "/builder" && target.includes("resumeId=")) return "Opening your resume…";
  if (path === "/builder") return "Opening the builder…";
  if (path.startsWith("/dashboard")) return "Opening My Resumes…";
  if (path.startsWith("/pricing")) return "Opening plans…";
  if (path.startsWith("/templates")) return "Opening templates…";
  if (path.startsWith("/login")) return "Opening sign-in…";
  if (path.startsWith("/billing")) return "Checking your payment…";
  return "Loading…";
}

/**
 * Mark a navigation as started. Returns false (and does nothing) when the
 * target is the page we're already on, since the URL would never change and
 * the indicator would otherwise hang until its safety timeout.
 */
export function startNavigation(href: string, label?: string): boolean {
  const target = toLocalTarget(href);
  if (target === null || target === currentTarget()) return false;
  state = {
    pending: true,
    label: label ?? labelForTarget(target),
    target,
    startedAt: Date.now(),
  };
  emit();
  return true;
}

export function finishNavigation() {
  if (!state.pending) return;
  state = IDLE;
  emit();
}
