"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { useResumeStore } from "@/store/resumeStore";
import { saveDraftToCloud } from "@/lib/cloud/saveDraftToCloud";
import { listResumes } from "@/lib/cloud/resumeApi";
import { isResumeNonEmpty } from "@/lib/resumeContent";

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
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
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
    listResumes()
      .then(async (existing) => {
        if (existing.length > 0) {
          setOpen(true);
          return;
        }
        const row = await saveDraftToCloud();
        markPrompted();
        // Open the saved resume in the editor (also from /dashboard, whose
        // list was rendered before this save and wouldn't show it yet).
        router.replace(`/?resumeId=${row.id}`);
      })
      .catch(() => {
        // Couldn't check or save automatically: fall back to asking.
        setOpen(true);
      });
  }, [loading, userId, router]);

  async function handleSave() {
    setSaving(true);
    try {
      const row = await saveDraftToCloud();
      markPrompted();
      setOpen(false);
      router.push(`/?resumeId=${row.id}`);
    } catch {
      setSaving(false);
    }
  }

  function handleDismiss() {
    markPrompted();
    setOpen(false);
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
