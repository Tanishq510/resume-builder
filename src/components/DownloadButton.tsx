"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  CloudUpload,
  Download,
  FileDown,
  FileJson,
  Loader2,
} from "lucide-react";
import { pdf } from "@react-pdf/renderer";
import { useResumeStore } from "@/store/resumeStore";
import { useAuth } from "@/components/auth/AuthProvider";
import { useDialogs } from "@/components/ui/DialogProvider";
import { createClient } from "@/lib/supabase/client";
import { ResumeDocument } from "@/components/pdf/ResumeDocument";
import { resumeToMarkdown } from "@/lib/exportMarkdown";
import { resumeToJson } from "@/lib/resumeJson";
import { trackEvent } from "@/lib/analytics";
import { hasCustomHeadings } from "@/lib/sectionHeadings";
import type { ResumeData } from "@/types/resume";
import {
  DriveStatusOverlay,
  type DriveOverlayState,
} from "@/components/drive/DriveStatusOverlay";

const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file";

const DRIVE_ERROR_MESSAGE: Record<string, string> = {
  server_misconfigured:
    "The server isn't set up for Drive uploads yet. Please try again later.",
  invalid_request: "Something went wrong preparing the upload. Try again.",
  upload_failed: "Google Drive rejected the upload.",
  token_exchange_failed: "Couldn't authenticate with Google.",
  unauthenticated: "You need to be signed in to save to Drive.",
  network: "Couldn't reach the server. Check your connection and try again.",
};

function baseFileName(fullName: string) {
  const base = fullName.trim() || "resume";
  return base.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
}

function countFilledSections(resume: ResumeData) {
  return [
    resume.experience,
    resume.education,
    resume.skills,
    resume.projects,
    resume.certificates,
    resume.achievements,
  ].filter((section) => section.length > 0).length;
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Mobile Safari reads the blob after click() returns; revoking straight
  // away can leave it with nothing to save. Give it a moment first.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function DownloadButton() {
  const resume = useResumeStore((s) => s.resume);
  const templateId = useResumeStore((s) => s.templateId);
  const sectionOrder = useResumeStore((s) => s.sectionOrder);
  const headingOverrides = useResumeStore((s) => s.headingOverrides);
  const activeResumeId = useResumeStore((s) => s.activeResumeId);
  const { user } = useAuth();
  const { prompt } = useDialogs();
  const [isGenerating, setIsGenerating] = useState(false);
  const [driveState, setDriveState] = useState<DriveOverlayState | null>(null);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const driveRetryHandled = useRef(false);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleDownloadPdf = async () => {
    setOpen(false);
    setIsGenerating(true);
    try {
      const blob = await pdf(
        <ResumeDocument
          resume={resume}
          templateId={templateId}
          sectionOrder={sectionOrder}
          headingOverrides={headingOverrides}
        />
      ).toBlob();
      downloadBlob(blob, `${baseFileName(resume.personalInfo.fullName)}-resume.pdf`);
      trackEvent("resume_download", {
        template: templateId,
        method: "pdf",
        sections_filled: countFilledSections(resume),
        headings_customized: hasCustomHeadings(headingOverrides),
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadMarkdown = () => {
    setOpen(false);
    const markdown = resumeToMarkdown(resume, sectionOrder, headingOverrides);
    downloadBlob(
      new Blob([markdown], { type: "text/markdown;charset=utf-8" }),
      `${baseFileName(resume.personalInfo.fullName)}-resume.md`
    );
    trackEvent("resume_download", {
      template: templateId,
      method: "markdown",
      sections_filled: countFilledSections(resume),
      headings_customized: hasCustomHeadings(headingOverrides),
    });
  };

  const handleDownloadJson = () => {
    setOpen(false);
    const json = resumeToJson({ resume, templateId, sectionOrder, headingOverrides });
    downloadBlob(
      new Blob([json], { type: "application/json;charset=utf-8" }),
      `${baseFileName(resume.personalInfo.fullName)}-resume.json`
    );
    trackEvent("resume_download", {
      template: templateId,
      method: "json",
      sections_filled: countFilledSections(resume),
      headings_customized: hasCustomHeadings(headingOverrides),
    });
  };

  function startDriveConnect(filename: string) {
    setDriveState({ kind: "connecting" });
    const supabase = createClient();
    // redirectTo must be exactly "/auth/callback" with no query string:
    // Supabase's redirect URL allow-list does an exact match (including
    // query params) for non-wildcard entries, so anything appended here
    // would silently fail to match and fall back to Site URL instead of
    // completing the sign-in (this bit us once already for the plain
    // sign-in flow). The "where to return to" state goes through
    // sessionStorage instead, which survives the full-page redirect to
    // Google and back since it's the same tab/origin.
    const returnTo = `${window.location.pathname}${window.location.search}`;
    sessionStorage.setItem("postAuthReturnTo", returnTo);
    sessionStorage.setItem("driveConnect:pending", "1");
    sessionStorage.setItem("driveConnect:filename", filename);
    void supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        scopes: DRIVE_SCOPE,
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { access_type: "offline", prompt: "consent" },
      },
    });
  }

  async function uploadToDrive(filename: string) {
    setDriveState({ kind: "uploading" });
    try {
      const blob = await pdf(
        <ResumeDocument
          resume={resume}
          templateId={templateId}
          sectionOrder={sectionOrder}
          headingOverrides={headingOverrides}
        />
      ).toBlob();
      const formData = new FormData();
      formData.append("file", blob, "resume.pdf");
      formData.append("filename", filename);
      const res = await fetch("/api/drive/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setDriveState({ kind: "success", webViewLink: json.webViewLink });
        trackEvent("resume_download", {
          template: templateId,
          method: "drive",
          sections_filled: countFilledSections(resume),
          headings_customized: hasCustomHeadings(headingOverrides),
        });
      } else if (json.error === "reconnect_required" || json.error === "not_connected") {
        startDriveConnect(filename);
      } else {
        const baseMessage =
          DRIVE_ERROR_MESSAGE[json.error as string] ?? "Something went wrong.";
        setDriveState({
          kind: "error",
          message: json.detail ? `${baseMessage} (${json.detail})` : baseMessage,
        });
      }
    } catch {
      setDriveState({ kind: "error", message: DRIVE_ERROR_MESSAGE.network });
    }
  }

  async function handleSaveToDrive() {
    setOpen(false);
    const filename = await prompt({
      title: "Save to Google Drive",
      label: "File name",
      initialValue: `${baseFileName(resume.personalInfo.fullName)}-resume.pdf`,
      confirmLabel: "Save",
    });
    if (!filename || !filename.trim()) return;
    const trimmedFilename = filename.trim();

    if (!user) {
      startDriveConnect(trimmedFilename);
      return;
    }
    // Show the overlay immediately — otherwise there's a dead gap between
    // confirming the filename and anything appearing on screen while this
    // status check round-trips to the server.
    setDriveState({ kind: "uploading" });
    const res = await fetch("/api/drive/status");
    const { connected, misconfigured } = await res.json();
    if (misconfigured) {
      setDriveState({ kind: "error", message: DRIVE_ERROR_MESSAGE.server_misconfigured });
      return;
    }
    if (!connected) {
      startDriveConnect(trimmedFilename);
      return;
    }
    await uploadToDrive(trimmedFilename);
  }

  // After returning from the Drive-connect OAuth redirect (bounced back to
  // this page by DashboardClient/wherever landed first — see
  // "driveConnect:returnTo" in sessionStorage), finish the save
  // automatically. If a cloud resume is being loaded (resumeId in the URL),
  // wait for it to actually finish loading into the store first — a fresh
  // page load always starts in local/anonymous mode until CloudResumeLoader
  // asynchronously swaps in the cloud resume, so uploading immediately would
  // otherwise capture the wrong content.
  useEffect(() => {
    if (driveRetryHandled.current) return;
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("driveConnect:pending") !== "1") return;

    const resumeIdParam = new URLSearchParams(window.location.search).get(
      "resumeId"
    );
    if (resumeIdParam && activeResumeId !== resumeIdParam) return;

    driveRetryHandled.current = true;
    const filename =
      sessionStorage.getItem("driveConnect:filename") ??
      `${baseFileName(resume.personalInfo.fullName)}-resume.pdf`;
    sessionStorage.removeItem("driveConnect:pending");
    sessionStorage.removeItem("driveConnect:filename");
    // Deferred: this is reacting to an external redirect-return event, not
    // synchronizing render output, and the deferral keeps the resulting
    // setDriveState calls out of the effect body itself.
    queueMicrotask(() => {
      void uploadToDrive(filename);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeResumeId]);

  const menuItem =
    "flex w-full items-start gap-2.5 px-4 py-2.5 text-left text-sm text-ink hover:bg-slate-50";
  return (
    <div className="relative" data-tour="download" ref={containerRef}>
      <div className="flex h-11">
        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={isGenerating}
          className="flex items-center gap-2 rounded-l-lg bg-ink pl-3 pr-3 text-sm font-semibold text-white hover:bg-ink-soft disabled:cursor-wait disabled:opacity-80 sm:pl-4"
        >
          {isGenerating ? (
            <Loader2 size={16} className="animate-spin" aria-hidden />
          ) : (
            <Download size={16} aria-hidden />
          )}
          <span className="sm:hidden">{isGenerating ? "PDF…" : "PDF"}</span>
          <span className="hidden sm:inline">{isGenerating ? "Preparing PDF…" : "Download PDF"}</span>
        </button>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="More download options"
          className={`flex w-9 items-center justify-center rounded-r-lg border-l border-ink-soft text-white hover:bg-ink-soft ${
            open ? "bg-ink-soft" : "bg-ink"
          }`}
        >
          <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
        </button>
      </div>
      {open && (
        <div
          role="menu"
          aria-label="Download options"
          className="absolute right-0 top-full z-40 mt-2 w-72 overflow-hidden rounded-xl border border-rule bg-white py-1.5 shadow-lg"
        >
          <button type="button" role="menuitem" onClick={handleDownloadPdf} className={menuItem}>
            <Download size={16} className="mt-0.5 shrink-0 text-graphite" aria-hidden />
            <span><span className="block font-medium">PDF</span><span className="block text-xs text-graphite">What you send to recruiters</span></span>
          </button>
          <button type="button" role="menuitem" onClick={handleSaveToDrive} className={menuItem}>
            <CloudUpload size={16} className="mt-0.5 shrink-0 text-graphite" aria-hidden />
            <span><span className="block font-medium">Save to Google Drive</span><span className="block text-xs text-graphite">A PDF copy in your Drive</span></span>
          </button>
          <button type="button" role="menuitem" onClick={handleDownloadMarkdown} className={menuItem}>
            <FileDown size={16} className="mt-0.5 shrink-0 text-graphite" aria-hidden />
            <span><span className="block font-medium">Markdown</span><span className="block text-xs text-graphite">Plain text for job portals</span></span>
          </button>
          <button type="button" role="menuitem" onClick={handleDownloadJson} className={menuItem}>
            <FileJson size={16} className="mt-0.5 shrink-0 text-graphite" aria-hidden />
            <span><span className="block font-medium">JSON backup</span><span className="block text-xs text-graphite">Bring it back later with Import a resume</span></span>
          </button>
        </div>
      )}

      {driveState && (
        <DriveStatusOverlay
          state={driveState}
          onClose={() => setDriveState(null)}
          onRetry={() => {
            const filename = `${baseFileName(resume.personalInfo.fullName)}-resume.pdf`;
            void uploadToDrive(filename);
          }}
        />
      )}
    </div>
  );
}
