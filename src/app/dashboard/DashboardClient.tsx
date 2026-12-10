"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { useNavigate } from "@/components/nav/useNavigate";
import Link from "next/link";
import {
  ArrowLeft,
  FilePlus2,
  FileText,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  createResume,
  deleteResume,
  updateResume,
  type ResumeSummary,
} from "@/lib/cloud/resumeApi";
import { emptyResume } from "@/lib/sampleData";
import { defaultSectionOrder } from "@/lib/sections";
import { defaultTemplateId, templateOptions, type TemplateId } from "@/lib/templates";
import { UserMenu } from "@/components/auth/UserMenu";
import { ResumePreviewModal } from "@/components/dashboard/ResumePreviewModal";
import { useDialogs } from "@/components/ui/DialogProvider";
import { BUILDER_PATH, builderHref } from "@/lib/routes";

// Full, literal class strings — Tailwind's scanner only picks up complete
// class names it can find as-is in the source, so these can't be built by
// concatenating a color name at runtime (e.g. `${color}/15` never appears
// literally anywhere and would silently generate no CSS).
const TEMPLATE_BADGE: Record<TemplateId, { bg: string; icon: string }> = {
  modern: { bg: "bg-indigo-100", icon: "text-indigo-600" },
  classic: { bg: "bg-amber-100", icon: "text-amber-600" },
  minimal: { bg: "bg-slate-200", icon: "text-slate-600" },
  compact: { bg: "bg-emerald-100", icon: "text-emerald-600" },
  executive: { bg: "bg-sky-100", icon: "text-sky-700" },
  graduate: { bg: "bg-blue-100", icon: "text-blue-600" },
  professional: { bg: "bg-sky-100", icon: "text-sky-800" },
  traditional: { bg: "bg-stone-200", icon: "text-stone-700" },
  chronological: { bg: "bg-green-100", icon: "text-green-700" },
  technical: { bg: "bg-teal-100", icon: "text-teal-700" },
  centered: { bg: "bg-violet-100", icon: "text-violet-600" },
  banner: { bg: "bg-slate-800", icon: "text-white" },
  monochrome: { bg: "bg-neutral-200", icon: "text-black" },
  universal: { bg: "bg-slate-100", icon: "text-slate-500" },
  simple: { bg: "bg-lime-100", icon: "text-lime-700" },
  clean: { bg: "bg-rose-100", icon: "text-rose-600" },
  spacious: { bg: "bg-cyan-100", icon: "text-cyan-700" },
};

const TEMPLATE_NAME: Record<TemplateId, string> = Object.fromEntries(
  templateOptions.map((t) => [t.id, t.name])
) as Record<TemplateId, string>;

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function CardMenu({
  onRename,
  onDelete,
  disabled,
}: {
  onRename: () => void;
  onDelete: () => void;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Resume actions"
        className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
      >
        <MoreHorizontal size={16} />
      </button>
      {open && (
        <div
          role="menu"
          onClick={(e) => e.stopPropagation()}
          className="animate-overlay-pop absolute right-0 top-full z-20 mt-1 w-36 overflow-hidden rounded-md border border-slate-200 bg-white py-1 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onRename();
            }}
            className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-50"
          >
            <Pencil size={13} /> Rename
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
            className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-red-600 hover:bg-red-50"
          >
            <Trash2 size={13} /> Delete
          </button>
        </div>
      )}
    </div>
  );
}

export function DashboardClient({
  initialResumes,
}: {
  initialResumes: ResumeSummary[];
}) {
  const [resumes, setResumes] = useState(initialResumes);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const navigate = useNavigate();
  const { confirm, prompt } = useDialogs();

  // If we landed here because a sign-in redirect (Drive "connect", or the
  // editor's "Sync" button) defaulted to /dashboard, bounce
  // straight back to wherever the user actually was. Whichever flow started
  // it finishes the rest itself once back there (DownloadButton via
  // "driveConnect:pending", SyncButton via "pendingCloudSave").
  useEffect(() => {
    const returnTo = sessionStorage.getItem("postAuthReturnTo");
    if (!returnTo) return;
    sessionStorage.removeItem("postAuthReturnTo");
    navigate(returnTo, { replace: true, label: "Taking you back…" });
  }, [navigate]);

  async function handleCreate() {
    setCreating(true);
    try {
      const row = await createResume({
        title: "Untitled Resume",
        templateId: defaultTemplateId,
        sectionOrder: defaultSectionOrder,
        headingOverrides: {},
        data: emptyResume,
      });
      // Not reset on success: the button stays on "Creating…" (and the
      // navigation loader takes over) until the editor replaces this page.
      navigate(builderHref(row.id), { label: "Opening your new resume…" });
    } catch {
      setCreating(false);
    }
  }

  async function handleRename(id: string) {
    const current = resumes.find((r) => r.id === id);
    const nextTitle = await prompt({
      title: "Rename resume",
      label: "Title",
      initialValue: current?.title ?? "",
      confirmLabel: "Rename",
    });
    if (!nextTitle || !nextTitle.trim()) return;

    setBusyId(id);
    try {
      await updateResume(id, { title: nextTitle.trim() });
      setResumes((prev) =>
        prev.map((r) => (r.id === id ? { ...r, title: nextTitle.trim() } : r))
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    const proceed = await confirm({
      title: "Delete this resume?",
      message: "This can't be undone.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (!proceed) return;

    setBusyId(id);
    try {
      await deleteResume(id);
      setResumes((prev) => prev.filter((r) => r.id !== id));
    } finally {
      setBusyId(null);
    }
  }

  function handleOpen(id: string) {
    setPreviewId(id);
  }

  return (
    // flex-1 (not min-h-screen): this div is itself a flex child of <body>
    // (which has min-h-full), and Footer is a sibling rendered after it by
    // the root layout, not inside it. flex-1 lets this div expand to fill
    // the leftover space up to the viewport height, pinning Footer to the
    // bottom on short pages (e.g. the empty state) instead of either
    // floating mid-page or — if this also had its own min-h-screen —
    // pushing Footer below an extra, redundant full viewport of blank space.
    <div className="flex flex-1 flex-col bg-slate-50">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href={BUILDER_PATH}
              title="Back to editor"
              className="flex items-center gap-1.5 text-slate-400 hover:text-slate-600"
            >
              <ArrowLeft size={16} />
            </Link>
            <div>
              <h1 className="text-sm font-semibold text-slate-900">
                My Resumes
              </h1>
              <p className="text-xs text-slate-500">
                {resumes.length === 0
                  ? "No resumes saved yet"
                  : `${resumes.length} saved resume${resumes.length === 1 ? "" : "s"}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCreate}
              disabled={creating}
              className="flex items-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              <FilePlus2 size={15} />
              {creating ? "Creating…" : "New resume"}
            </button>
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        {resumes.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
              <FileText size={26} className="text-slate-400" />
            </div>
            <h2 className="mt-5 text-base font-semibold text-slate-900">
              No saved resumes yet
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-slate-500">
              Create your first resume, or go back to{" "}
              <Link href={BUILDER_PATH} className="underline underline-offset-2">
                the editor
              </Link>{" "}
              and save your current draft from there.
            </p>
            <button
              type="button"
              onClick={handleCreate}
              disabled={creating}
              className="mt-6 flex items-center gap-1.5 rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              <FilePlus2 size={15} />
              {creating ? "Creating…" : "New resume"}
            </button>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {resumes.map((resume) => (
              <li
                key={resume.id}
                onClick={() => handleOpen(resume.id)}
                className="group cursor-pointer rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                style={busyId === resume.id ? { opacity: 0.6, pointerEvents: "none" } : undefined}
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${TEMPLATE_BADGE[resume.templateId].bg}`}
                  >
                    <FileText
                      size={16}
                      className={TEMPLATE_BADGE[resume.templateId].icon}
                    />
                  </div>
                  {busyId === resume.id ? (
                    <Loader2
                      size={16}
                      className="m-1.5 animate-spin text-slate-400"
                      aria-label="Working…"
                    />
                  ) : null}
                  <CardMenu
                    disabled={busyId === resume.id}
                    onRename={() => handleRename(resume.id)}
                    onDelete={() => handleDelete(resume.id)}
                  />
                </div>
                <h3 className="mt-3 truncate text-sm font-semibold text-slate-900">
                  {resume.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {TEMPLATE_NAME[resume.templateId]} · Updated{" "}
                  {formatDate(resume.updatedAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </main>

      {previewId && (
        <ResumePreviewModal
          key={previewId}
          resumeId={previewId}
          onClose={() => setPreviewId(null)}
        />
      )}
    </div>
  );
}
