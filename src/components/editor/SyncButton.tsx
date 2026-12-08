"use client";

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@/components/nav/useNavigate";
import { Loader2, RefreshCw } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { AuthTransitionOverlay } from "@/components/auth/AuthTransitionOverlay";
import { useResumeStore } from "@/store/resumeStore";
import { createClient } from "@/lib/supabase/client";
import { saveDraftToCloud } from "@/lib/cloud/saveDraftToCloud";

const PENDING_FLAG_KEY = "pendingCloudSave";
const RETURN_TO_KEY = "postAuthReturnTo";

// "Sync": the one direct, always-available "put what I'm working on right
// now into my account" action in the editor. Everything else that can lead to a
// cloud resume either requires already being signed in (the dashboard's
// "+ New resume", which also starts blank) or is a one-time nag
// (CloudImportPrompt, shown once right after signing in some other way) —
// neither answers "I'm drafting anonymously for the first time, how do I
// save this specific resume?"
export function SyncButton() {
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
      navigate(`/?resumeId=${row.id}`, { label: "Opening your synced resume…" });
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

  return (
    <>
      {redirecting && <AuthTransitionOverlay message="Redirecting to Google…" />}
      <button
        type="button"
        onClick={handleClick}
        disabled={saving}
        title={
          user
            ? "Sync this resume to your account"
            : "Sign in with Google to sync this resume to your account"
        }
        className="flex items-center gap-2 rounded-md border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving ? (
          <Loader2 size={15} className="animate-spin" />
        ) : (
          <RefreshCw size={15} />
        )}
        {saving ? "Syncing…" : "Sync"}
      </button>
    </>
  );
}
