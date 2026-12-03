"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FilePlus2, FileText, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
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

const TEMPLATE_COLOR: Record<TemplateId, string> = {
  modern: "bg-indigo-500",
  classic: "bg-amber-500",
  minimal: "bg-slate-400",
  compact: "bg-emerald-500",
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
          className="absolute right-0 top-full z-20 mt-1 w-36 overflow-hidden rounded-md border border-slate-200 bg-white py-1 shadow-lg"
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
  const router = useRouter();
  const { confirm, prompt } = useDialogs();

  // If we landed here because the Google Drive "connect" OAuth redirect
  // defaulted to /dashboard, bounce straight back to wherever the user
  // actually was (DownloadButton picks up the rest via "driveConnect:pending"
  // in sessionStorage and finishes the upload once back there).
  useEffect(() => {
    const returnTo = sessionStorage.getItem("driveConnect:returnTo");
    if (!returnTo) return;
    sessionStorage.removeItem("driveConnect:returnTo");
    router.replace(returnTo);
  }, [router]);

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
      router.push(`/?resumeId=${row.id}`);
    } finally {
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
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold text-slate-900">My Resumes</h1>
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

      {resumes.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-xl border border-dashed border-slate-300 px-6 py-16 text-center">
          <FileText size={32} className="text-slate-300" />
          <h2 className="mt-4 text-sm font-semibold text-slate-900">
            No saved resumes yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Create your first resume, or go back to{" "}
            <Link href="/" className="underline underline-offset-2">
              the editor
            </Link>{" "}
            and save your current draft from there.
          </p>
          <button
            type="button"
            onClick={handleCreate}
            disabled={creating}
            className="mt-5 flex items-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <FilePlus2 size={15} />
            {creating ? "Creating…" : "New resume"}
          </button>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {resumes.map((resume) => (
            <li
              key={resume.id}
              onClick={() => handleOpen(resume.id)}
              className="group cursor-pointer rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow-md"
              style={busyId === resume.id ? { opacity: 0.6, pointerEvents: "none" } : undefined}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${TEMPLATE_COLOR[resume.templateId]}`}
                  aria-hidden
                />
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

      {previewId && (
        <ResumePreviewModal
          key={previewId}
          resumeId={previewId}
          onClose={() => setPreviewId(null)}
        />
      )}
    </main>
  );
}
