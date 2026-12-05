"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  CircleAlert,
  CircleCheck,
  CircleHelp,
  Loader2,
  MoreVertical,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { useOnboardingStore } from "@/store/onboardingStore";
import { extractTextFromFile } from "@/lib/fileText";
import { parseResumeText } from "@/lib/resumeParser";
import { parseResumeJson } from "@/lib/resumeJson";
import { useDialogs } from "@/components/ui/DialogProvider";

type ImportStatus =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "success"; message: string }
  | { state: "error"; message: string };

// Portaled rather than positioned relative to the menu button: the menu
// closes as soon as a file is picked (same as every other item here), so by
// the time success/error is known there's no open dropdown left to anchor a
// popover to.
function ImportToast({ status }: { status: ImportStatus }) {
  if (status.state !== "success" && status.state !== "error") return null;
  return createPortal(
    <div
      className={`animate-overlay-pop fixed bottom-4 right-4 z-50 w-72 rounded-md border p-3 text-xs shadow-lg ${
        status.state === "success"
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-red-200 bg-red-50 text-red-800"
      }`}
    >
      <div className="flex items-start gap-1.5">
        {status.state === "success" ? (
          <CircleCheck size={14} className="mt-0.5 shrink-0" />
        ) : (
          <CircleAlert size={14} className="mt-0.5 shrink-0" />
        )}
        <span>{status.message}</span>
      </div>
    </div>,
    document.body
  );
}

export function MoreMenu() {
  const importResume = useResumeStore((s) => s.importResume);
  const loadSample = useResumeStore((s) => s.loadSample);
  const clearAll = useResumeStore((s) => s.clearAll);
  const restoreSnapshot = useResumeStore((s) => s.restoreSnapshot);
  const isSamplePreview = useResumeStore((s) => s.isSamplePreview);
  const openOverview = useOnboardingStore((s) => s.openOverview);
  const { confirm } = useDialogs();
  const [open, setOpen] = useState(false);
  const [importStatus, setImportStatus] = useState<ImportStatus>({
    state: "idle",
  });
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const flashImportStatus = (next: ImportStatus) => {
    setImportStatus(next);
    if (next.state === "success" || next.state === "error") {
      window.setTimeout(() => setImportStatus({ state: "idle" }), 5000);
    }
  };

  const handleFile = async (file: File) => {
    flashImportStatus({ state: "loading" });
    if (file.name.toLowerCase().endsWith(".json") || file.type === "application/json") {
      try {
        const snapshot = parseResumeJson(await file.text());
        const proceed = await confirm({
          title: "Restore from JSON backup?",
          message: `Replace everything in the editor (content, format, section order and headings) with "${file.name}"?`,
          confirmLabel: "Restore",
        });
        if (!proceed) {
          flashImportStatus({ state: "idle" });
          return;
        }
        restoreSnapshot(snapshot);
        flashImportStatus({ state: "success", message: "Restored from JSON backup." });
      } catch (err) {
        flashImportStatus({
          state: "error",
          message: err instanceof Error ? err.message : "Couldn't read that file.",
        });
      }
      return;
    }
    try {
      const text = await extractTextFromFile(file);
      const parsed = parseResumeText(text);

      const foundParts = [
        parsed.experience.length && "experience",
        parsed.education.length && "education",
        parsed.skills.length && "skills",
        parsed.projects.length && "projects",
        parsed.certificates.length && "certificates",
        parsed.achievements.length && "achievements",
      ].filter(Boolean) as string[];

      if (!parsed.personalInfo.fullName && foundParts.length === 0) {
        flashImportStatus({
          state: "error",
          message:
            "Couldn't find recognizable resume sections in that file. Try a different file or fill the form manually.",
        });
        return;
      }

      const proceed = await confirm({
        title: "Import resume data?",
        message: `Import data from "${file.name}"? This will replace the section(s) found (${
          foundParts.length ? foundParts.join(", ") : "contact details"
        }) in your current resume.`,
        confirmLabel: "Import",
      });
      if (!proceed) {
        flashImportStatus({ state: "idle" });
        return;
      }

      importResume(parsed);
      flashImportStatus({
        state: "success",
        message:
          "Imported — review the fields below, extraction from PDFs/DOCX isn't always perfect.",
      });
    } catch (err) {
      flashImportStatus({
        state: "error",
        message:
          err instanceof Error ? err.message : "Couldn't read that file.",
      });
    }
  };

  const handleUploadClick = () => {
    setOpen(false);
    fileInputRef.current?.click();
  };

  const handleLoadSample = async () => {
    setOpen(false);
    if (
      isSamplePreview ||
      (await confirm({
        title: "Load sample data?",
        message: "This will overwrite your current resume with dummy content.",
      }))
    ) {
      loadSample();
    }
  };

  const handleClear = async () => {
    setOpen(false);
    if (
      await confirm({
        title: "Clear all resume data?",
        message: "This can't be undone.",
        confirmLabel: "Clear all",
        danger: true,
      })
    ) {
      clearAll();
    }
  };

  const handleAbout = () => {
    setOpen(false);
    openOverview();
  };

  return (
    <div className="relative" data-tour="import" ref={containerRef}>
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,.txt,.md,.json,application/json,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) handleFile(file);
        }}
      />
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        title="More"
        className="flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        {importStatus.state === "loading" ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <MoreVertical size={16} />
        )}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-20 mt-2 w-56 overflow-hidden rounded-md border border-slate-200 bg-white py-1 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            onClick={handleUploadClick}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
          >
            <Upload size={14} /> Upload resume
          </button>
          <div className="my-1 border-t border-slate-100" />
          <button
            type="button"
            role="menuitem"
            onClick={handleLoadSample}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
          >
            <Sparkles size={14} />
            Load sample data
            {isSamplePreview && (
              <span className="ml-auto rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-amber-700">
                Previewing
              </span>
            )}
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={handleClear}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
          >
            <Trash2 size={14} /> Clear all
          </button>
          <div className="my-1 border-t border-slate-100" />
          <button
            type="button"
            role="menuitem"
            onClick={handleAbout}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
          >
            <CircleHelp size={14} /> About &amp; tour
          </button>
        </div>
      )}
      <ImportToast status={importStatus} />
    </div>
  );
}
