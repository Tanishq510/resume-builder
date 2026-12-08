import { Loader2 } from "lucide-react";

// The one full-screen "please wait" used everywhere (route loading screens,
// opening a resume, auth redirects, slow navigations), so moving from one
// to the next never changes what's on screen.
//
// Appears instantly and fully opaque by default: it usually replaces content
// that's wrong or out of date, and a fade-in would let that show through.
// delayed: stays invisible for ~150ms, then fades in. Use it where the wait
// is usually near-instant (e.g. reading the local session) so fast cases
// don't flash a spinner, while slow ones still get one.
export function FullPageLoader({
  message = "Loading…",
  delayed = false,
  zIndex = "z-[60]",
}: {
  message?: string;
  delayed?: boolean;
  zIndex?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 ${zIndex} flex flex-col items-center justify-center gap-3 bg-white ${
        delayed ? "animate-loader-delayed" : ""
      }`}
    >
      <Loader2 size={28} className="animate-spin text-slate-400" aria-hidden />
      <p className="text-sm text-slate-500">{message}</p>
    </div>
  );
}
