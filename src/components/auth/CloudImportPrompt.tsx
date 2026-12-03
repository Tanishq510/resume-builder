"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { useResumeStore } from "@/store/resumeStore";
import { createResume } from "@/lib/cloud/resumeApi";
import type { ResumeData } from "@/types/resume";

const PROMPTED_FLAG_KEY = "resume-builder:cloud-import-prompted";

function isResumeNonEmpty(resume: ResumeData): boolean {
  return (
    resume.personalInfo.fullName.trim() !== "" ||
    resume.personalInfo.summary.trim() !== "" ||
    resume.experience.length > 0 ||
    resume.education.length > 0 ||
    resume.projects.length > 0 ||
    resume.certificates.length > 0 ||
    resume.achievements.length > 0 ||
    resume.skills.some((group) => group.name.trim() !== "" || group.skills.length > 0)
  );
}

// Shown once, the first time a signed-in session is detected, if the
// anonymous local draft has real content worth offering to save. Never
// shown again after a choice is made (tracked via a one-time localStorage
// flag, separate from the resume data itself).
export function CloudImportPrompt() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const hasChecked = useRef(false);

  useEffect(() => {
    if (loading || !user || hasChecked.current) return;
    hasChecked.current = true;

    let alreadyPrompted = false;
    try {
      alreadyPrompted = window.localStorage.getItem(PROMPTED_FLAG_KEY) === "true";
    } catch {
      // localStorage unavailable (private mode, etc.) — treat as not yet prompted.
    }
    if (alreadyPrompted) return;

    const state = useResumeStore.getState();
    if (state.activeResumeId) return; // already in cloud mode somehow
    if (!state.isSamplePreview && isResumeNonEmpty(state.resume)) {
      // Deferred rather than called directly in the effect body: this is
      // reacting to an external auth event, not synchronizing render output.
      queueMicrotask(() => setOpen(true));
    }
  }, [loading, user]);

  function markPrompted() {
    try {
      window.localStorage.setItem(PROMPTED_FLAG_KEY, "true");
    } catch {
      // ignore
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      const state = useResumeStore.getState();
      const row = await createResume({
        title: state.resume.personalInfo.fullName
          ? `${state.resume.personalInfo.fullName}'s Resume`
          : "Untitled Resume",
        templateId: state.templateId,
        sectionOrder: state.sectionOrder,
        headingOverrides: state.headingOverrides,
        data: state.resume,
      });
      state.loadCloudResume(row);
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
