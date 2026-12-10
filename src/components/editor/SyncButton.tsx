"use client";

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@/components/nav/useNavigate";
import { ChevronRight, CloudUpload, Loader2 } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { AuthTransitionOverlay } from "@/components/auth/AuthTransitionOverlay";
import { useResumeStore } from "@/store/resumeStore";
import { createClient } from "@/lib/supabase/client";
import { saveDraftToCloud } from "@/lib/cloud/saveDraftToCloud";
import { builderHref } from "@/lib/routes";

const PENDING_FLAG_KEY = "pendingCloudSave";
const RETURN_TO_KEY = "postAuthReturnTo";

// "Sync": the one direct, always-available "put what I'm working on right
// now into my account" action in the editor. Everything else that can lead to a
// cloud resume either requires already being signed in (the dashboard's
// "+ New resume", which also starts blank) or is a one-time nag
// (CloudImportPrompt, shown once right after signing in some other way) —
// neither answers "I'm drafting anonymously for the first time, how do I
// save this specific resume?"
export function SyncButton({
  variant = "button",
  className = "",
}: {
  /** "button": the header button. "row": the Write tab's next-step row. */
  variant?: "button" | "row";
  className?: string;
}) {
  const { user, loading } = useAuth();
  const activeResumeId = useResumeStore((s) => s.activeResumeId);
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const retryHandled = useRef(false);

  async function runSave(retriesLeft = 0) {
    setSaving(true);
    try {
      const row = await saveDraftToCloud();
      // "Syncing…" stays until the synced copy opens (no reset on success).
      navigate(builderHref(row.id), { label: "Opening your synced resume…" });
    } catch {
      if (retriesLeft > 0) {
        // Right after the sign-in redirect the session can take a moment to
        // settle; one quiet retry keeps that from silently dropping the save.
        setTimeout(() => void runSave(retriesLeft - 1), 1500);
        return;
      }
      setSaving(false);
    }
  }

  function handleClick() {
    if (!user) {
      setRedirecting(true);
      sessionStorage.setItem(
        RETURN_TO_KEY,
        `${window.location.pathname}${window.location.search}`
      );
      sessionStorage.setItem(PENDING_FLAG_KEY, "1");
      const supabase = createClient();
      void supabase.auth.signInWithOAuth({
        provider: "google",
        // Bare path, no query string: Supabase's redirect allow-list does
        // an exact match including query params for non-wildcard entries,
        // so "where to return to" travels via sessionStorage instead.
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      return;
    }
    void runSave();
  }

  // After bouncing back from the sign-in redirect (DashboardClient sends us
  // back here via "postAuthReturnTo" once it lands on /dashboard), finish
  // the save automatically instead of making the user click again.
  useEffect(() => {
    if (retryHandled.current) return;
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem(PENDING_FLAG_KEY) !== "1") return;
    if (loading || !user) return;

    retryHandled.current = true;
    sessionStorage.removeItem(PENDING_FLAG_KEY);
    // Deferred: reacting to an external redirect-return event, not
    // synchronizing render output.
    queueMicrotask(() => {
      void runSave(1);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, user]);

  if (activeResumeId) return null;

  if (variant === "row") {
    return (
      <>
        {redirecting && <AuthTransitionOverlay message="Redirecting to Google…" />}
        <button
          type="button"
          onClick={handleClick}
          disabled={saving}
          className={`flex min-h-11 w-full items-center gap-3 rounded-xl border border-rule bg-white px-4 py-2.5 text-left hover:border-slate-300 disabled:opacity-60 ${className}`}
        >
          <span className="text-[13px] text-graphite">Next</span>
          <span className="min-w-0 flex-1 text-sm font-semibold text-ink">
            <span className="marker">
              {saving
                ? "Saving to your account…"
                : user
                  ? "Save this resume to your account"
                  : "Save to your account and see your score"}
            </span>
          </span>
          {saving ? (
            <Loader2 size={16} className="shrink-0 animate-spin text-graphite" aria-hidden />
          ) : (
            <ChevronRight size={16} className="shrink-0 text-graphite" aria-hidden />
          )}
        </button>
      </>
    );
  }

  return (
    <>
      {redirecting && <AuthTransitionOverlay message="Redirecting to Google…" />}
      <button
        type="button"
        onClick={handleClick}
        disabled={saving}
        title={
          user
            ? "Save this resume to your account"
            : "Sign in with Google to save this resume to your account"
        }
        className={`flex h-11 items-center gap-2 rounded-lg border border-rule bg-white px-3.5 text-sm font-semibold text-ink hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      >
        {saving ? (
          <Loader2 size={15} className="animate-spin" aria-hidden />
        ) : (
          <CloudUpload size={16} aria-hidden />
        )}
        {saving ? "Saving…" : "Save to account"}
      </button>
    </>
  );
}
