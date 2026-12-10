"use client";

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@/components/nav/useNavigate";
import { FullPageLoader } from "@/components/ui/FullPageLoader";
import { getNavProgress, subscribeNavProgress } from "@/lib/navigation/progress";
import { useAuth } from "@/components/auth/AuthProvider";
import { useResumeStore } from "@/store/resumeStore";
import { saveDraftToCloud } from "@/lib/cloud/saveDraftToCloud";
import { listResumes } from "@/lib/cloud/resumeApi";
import { isResumeNonEmpty } from "@/lib/resumeContent";
import { builderHref } from "@/lib/routes";

const PROMPTED_FLAG_KEY = "resume-builder:cloud-import-prompted";
// Set by SyncButton before its sign-in redirect; it finishes that save itself.
const PENDING_SYNC_KEY = "pendingCloudSave";

function markPrompted() {
  try {
    window.localStorage.setItem(PROMPTED_FLAG_KEY, "true");
  } catch {
    // ignore
  }
}

type CoverState = null | "checking" | "saving";

// Lift the cover once the navigation to the saved resume has landed (the
// editor's own loading screen covers any fetch after that), or after 20s
// so a navigation that silently fails can't trap anyone. Call right after
// navigate(). Not tied to the store: saveDraftToCloud already switches it
// to the new resume while this page is still on screen.
function uncoverAfterNavigation(setCovering: (cover: CoverState) => void) {
  if (!getNavProgress().pending) {
    setCovering(null);
    return;
  }
  const unsubscribe = subscribeNavProgress(() => {
    if (!getNavProgress().pending) done();
  });
  const safety = setTimeout(done, 20_000);
  function done() {
    unsubscribe();
    clearTimeout(safety);
    setCovering(null);
  }
}

// Runs once, the first time a signed-in session is detected, if the
// anonymous local draft has real content:
// - Brand-new account (no cloud resumes yet): the draft is saved to the
//   account automatically. Asking here used to lose resumes — people who
//   signed up to see their score tapped "Don't save" and ended up with an
//   empty account.
// - Account that already has resumes: ask first, so an old local draft
//   doesn't silently add a copy they may not want.
// - A Sync-button sign-in is already saving this draft: do nothing, so the
//   two paths can't both insert it.
// Never runs again after that (one-time localStorage flag).
export function CloudImportPrompt() {
  const { user, loading } = useAuth();
  const userId = user?.id ?? null;
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  // The silent first-sign-in save: without a cover, the dashboard showed
  // "No saved resumes yet" for a second or two and then jumped to the editor.
  // This component lives in the root layout and never unmounts, so the
  // cover is lifted explicitly once the editor has the saved resume open.
  const [covering, setCovering] = useState<CoverState>(null);

  const hasChecked = useRef(false);

  useEffect(() => {
    if (loading || !userId || hasChecked.current) return;
    hasChecked.current = true;

    let alreadyPrompted = false;
    let syncPending = false;
    try {
      alreadyPrompted = window.localStorage.getItem(PROMPTED_FLAG_KEY) === "true";
      syncPending = window.sessionStorage.getItem(PENDING_SYNC_KEY) === "1";
    } catch {
      // Storage unavailable (private mode, etc.) — treat as not yet prompted.
    }
    if (alreadyPrompted) return;

    const state = useResumeStore.getState();
    if (state.activeResumeId) return; // already in cloud mode
    if (state.isSamplePreview || !isResumeNonEmpty(state.resume)) return;
    if (syncPending) {
      markPrompted();
      return;
    }

    // Deliberately not cancelled on re-render: the auth listener hands us a
    // fresh user object more than once after sign-in, and dropping this
    // half-way would lose the save. It only ever runs once (hasChecked).
    // Covered from the start: checking the account takes a round-trip, and
    // the page underneath (often "No saved resumes yet") is about to change.
    setCovering("checking");
    listResumes()
      .then(async (existing) => {
        if (existing.length > 0) {
          setCovering(null);
          setOpen(true);
          return;
        }
        setCovering("saving");
        const row = await saveDraftToCloud();
        markPrompted();
        // Open the saved resume in the editor (also from /dashboard, whose
        // list was rendered before this save and wouldn't show it yet).
        navigate(builderHref(row.id), {
          replace: true,
          label: "Opening your resume…",
        });
        uncoverAfterNavigation(setCovering);
      })
      .catch(() => {
        // Couldn't check or save automatically: fall back to asking.
        setCovering(null);
        setOpen(true);
      });
  }, [loading, userId, navigate]);

  async function handleSave() {
    setSaving(true);
    try {
      const row = await saveDraftToCloud();
      markPrompted();
      setOpen(false);
      setCovering("saving"); // same cover while the saved copy opens
      navigate(builderHref(row.id), { label: "Opening your resume…" });
      uncoverAfterNavigation(setCovering);
    } catch {
      setSaving(false);
    }
  }

  function handleDismiss() {
    markPrompted();
    setOpen(false);
  }

  if (covering) {
    return (
      <FullPageLoader
        message={
          covering === "checking"
            ? "Checking your account…"
            : "Saving your resume to your account…"
        }
      />
    );
  }

  if (!open) return null;

  return (
    <div className="animate-overlay-fade fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="animate-overlay-pop w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-gray-900">
          Save your resume to your account?
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          We found a resume you started without signing in. Save it to your
          account so you can access it from any device?
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={handleDismiss}
            disabled={saving}
            className="rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-50"
          >
            Don&apos;t save
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save it"}
          </button>
        </div>
      </div>
    </div>
  );
}
