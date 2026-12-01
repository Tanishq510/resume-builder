"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { useAuth } from "@/components/auth/AuthProvider";
import { DownloadButton } from "@/components/DownloadButton";
import { ImportResumeButton } from "@/components/ImportResumeButton";
import { MoreMenu } from "@/components/MoreMenu";

const SYNC_STATUS_LABEL: Record<string, string> = {
  idle: "Saved",
  saving: "Saving…",
  saved: "Saved",
  error: "Couldn't save — retrying",
};

export function Toolbar() {
  const isSamplePreview = useResumeStore((s) => s.isSamplePreview);
  const activeResumeId = useResumeStore((s) => s.activeResumeId);
  const activeResumeTitle = useResumeStore((s) => s.activeResumeTitle);
  const syncStatus = useResumeStore((s) => s.syncStatus);
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2">
          <FileText className="shrink-0 text-slate-900" size={20} />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold text-slate-900">
                Free Resume Builder
              </h1>
              {isSamplePreview && (
                <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-amber-700">
                  Previewing sample data
                </span>
              )}
            </div>
            {activeResumeId ? (
              <p className="text-xs text-slate-500">
                {activeResumeTitle ?? "Untitled Resume"} ·{" "}
                {SYNC_STATUS_LABEL[syncStatus]} ·{" "}
                <Link href="/dashboard" className="underline underline-offset-2">
                  My Resumes
                </Link>
              </p>
            ) : (
              <p className="text-xs text-slate-500">
                ATS-friendly · No sign-up · Saved automatically in your browser
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ImportResumeButton />
          <DownloadButton />
          {!activeResumeId &&
            (user ? (
              <Link
                href="/dashboard"
                className="rounded-md border border-slate-300 px-2.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                My Resumes
              </Link>
            ) : (
              <Link
                href="/login"
                className="rounded-md border border-slate-300 px-2.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Sign in
              </Link>
            ))}
          <MoreMenu />
        </div>
      </div>
    </header>
  );
}
