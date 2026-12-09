"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { useResumeStore } from "@/store/resumeStore";
import { getResume } from "@/lib/cloud/resumeApi";
import { useCloudAutosave } from "@/hooks/useCloudAutosave";
import { useNavigate } from "@/components/nav/useNavigate";
import { FullPageLoader } from "@/components/ui/FullPageLoader";

// Mounted on the editor page inside a <Suspense> boundary (it reads
// useSearchParams()). Switches the store into cloud mode when a valid
// resumeId is present and the user is signed in, and switches back to the
// anonymous local draft when it isn't.
//
// While a resume from the URL isn't on screen yet (session still being
// read, resume still being fetched, or on its way to /login or /dashboard)
// it covers the editor with a loading screen, decided during render so the
// previous resume or the sample never flashes up first.
export function CloudResumeLoader() {
  const searchParams = useSearchParams();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const resumeId = searchParams.get("resumeId");
  const activeResumeId = useResumeStore((state) => state.activeResumeId);
  const cloudResumeLoading = useResumeStore((state) => state.cloudResumeLoading);
  const loadCloudResume = useResumeStore((state) => state.loadCloudResume);
  const exitCloudResume = useResumeStore((state) => state.exitCloudResume);
  const setCloudResumeLoading = useResumeStore(
    (state) => state.setCloudResumeLoading
  );
  const loadedForId = useRef<string | null>(null);

  useCloudAutosave();

  // React's loading screen (below) is up from here on, so the pre-paint
  // cover from layout.tsx can go.
  useEffect(() => {
    document.documentElement.removeAttribute("data-resume-boot");
  }, []);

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
      navigate("/login", { replace: true, label: "Sign in to open this resume…" });
      return;
    }

    if (loadedForId.current === resumeId) return;
    loadedForId.current = resumeId;

    setCloudResumeLoading(true);
    getResume(resumeId)
      .then((row) => {
        if (!row) {
          setCloudResumeLoading(false);
          navigate("/dashboard", { replace: true });
          return;
        }
        loadCloudResume(row);
      })
      .catch(() => {
        setCloudResumeLoading(false);
        navigate("/dashboard", { replace: true });
      });
  }, [
    resumeId,
    user,
    loading,
    activeResumeId,
    loadCloudResume,
    exitCloudResume,
    setCloudResumeLoading,
    navigate,
  ]);

  const waitingForResume =
    Boolean(resumeId) && (resumeId !== activeResumeId || cloudResumeLoading);
  return waitingForResume ? <FullPageLoader message="Loading your resume…" /> : null;
}
