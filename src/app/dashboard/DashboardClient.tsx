"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  createResume,
  deleteResume,
  updateResume,
  type ResumeSummary,
} from "@/lib/cloud/resumeApi";
import { emptyResume } from "@/lib/sampleData";
import { defaultSectionOrder } from "@/lib/sections";
import { defaultTemplateId } from "@/lib/templates";
import { signOutAction } from "@/app/actions/auth";

export function DashboardClient({
  initialResumes,
}: {
  initialResumes: ResumeSummary[];
}) {
  const [resumes, setResumes] = useState(initialResumes);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const router = useRouter();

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
    const nextTitle = window.prompt("Rename resume", current?.title ?? "");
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
    if (!window.confirm("Delete this resume? This can't be undone.")) return;

    setBusyId(id);
    try {
      await deleteResume(id);
      setResumes((prev) => prev.filter((r) => r.id !== id));
    } finally {
      setBusyId(null);
    }
  }

  function handleOpen(id: string) {
    router.push(`/?resumeId=${id}`);
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">My Resumes</h1>
        <form action={signOutAction}>
          <button
            type="submit"
            className="text-sm text-gray-500 underline-offset-2 hover:underline"
          >
            Sign out
          </button>
        </form>
      </div>

      <button
        type="button"
        onClick={handleCreate}
        disabled={creating}
        className="mt-6 w-full rounded-md border border-dashed border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
      >
        {creating ? "Creating…" : "+ New resume"}
      </button>

      {resumes.length === 0 ? (
        <p className="mt-6 text-sm text-gray-500">
          No saved resumes yet. Create one above, or go back to{" "}
          <Link href="/" className="underline underline-offset-2">
            the editor
          </Link>{" "}
          and save your draft from there.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-gray-200 rounded-md border border-gray-200">
          {resumes.map((resume) => (
            <li
              key={resume.id}
              className="flex items-center justify-between gap-3 px-4 py-3"
            >
              <button
                type="button"
                onClick={() => handleOpen(resume.id)}
                className="min-w-0 flex-1 text-left"
              >
                <div className="truncate text-sm font-medium text-gray-900">
                  {resume.title}
                </div>
                <div className="text-xs text-gray-500">
                  Updated {new Date(resume.updatedAt).toLocaleDateString()}
                </div>
              </button>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => handleRename(resume.id)}
                  disabled={busyId === resume.id}
                  className="text-xs text-gray-500 underline-offset-2 hover:underline disabled:opacity-50"
                >
                  Rename
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(resume.id)}
                  disabled={busyId === resume.id}
                  className="text-xs text-red-600 underline-offset-2 hover:underline disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
