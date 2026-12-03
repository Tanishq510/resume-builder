"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { useResumeStore } from "@/store/resumeStore";
import { getResume } from "@/lib/cloud/resumeApi";
import { useCloudAutosave } from "@/hooks/useCloudAutosave";

// Mounted on the editor page inside a <Suspense> boundary (it reads
// useSearchParams()). Pure side-effect component: switches the store into
// cloud mode when a valid resumeId is present and the user is signed in,
// and switches back to the anonymous local draft when it isn't. Renders
// nothing itself.
export function CloudResumeLoader() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, loading } = useAuth();
  const resumeId = searchParams.get("resumeId");
  const activeResumeId = useResumeStore((state) => state.activeResumeId);
  const loadCloudResume = useResumeStore((state) => state.loadCloudResume);
  const exitCloudResume = useResumeStore((state) => state.exitCloudResume);
  const setCloudResumeLoading = useResumeStore(
    (state) => state.setCloudResumeLoading
  );
  const loadedForId = useRef<string | null>(null);

  useCloudAutosave();

  useEffect(() => {
    if (loading) return;

    if (!resumeId) {
      if (activeResumeId) exitCloudResume();
      loadedForId.current = null;
      return;
    }

    if (!user) {
      // A resumeId with no session: send to login rather than silently
      // falling back to the local draft, since the link implied cloud intent.
      router.replace("/login");
      return;
    }

    if (loadedForId.current === resumeId) return;
    loadedForId.current = resumeId;

    setCloudResumeLoading(true);
    getResume(resumeId)
      .then((row) => {
        if (!row) {
          setCloudResumeLoading(false);
          router.replace("/dashboard");
          return;
        }
        loadCloudResume(row);
      })
      .catch(() => {
        setCloudResumeLoading(false);
        router.replace("/dashboard");
      });
  }, [
    resumeId,
    user,
    loading,
    activeResumeId,
    loadCloudResume,
    exitCloudResume,
    setCloudResumeLoading,
    router,
  ]);

  return null;
}
