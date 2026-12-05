"use client";

import Link from "next/link";
import { FileText, Plus } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { UserMenu } from "@/components/auth/UserMenu";
import { DownloadButton } from "@/components/DownloadButton";
import { MoreMenu } from "@/components/MoreMenu";
import { SyncButton } from "@/components/editor/SyncButton";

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
                {SYNC_STATUS_LABEL[syncStatus]}
              </p>
            ) : (
              <p className="text-xs text-slate-500">
                ATS-friendly · No sign-up · Saved automatically in your browser
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/templates"
            title="Browse resume templates"
            aria-label="Browse resume templates"
            className="group flex items-center gap-1.5 rounded-md border border-slate-300 py-1.5 pl-1.5 pr-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-white transition-transform group-hover:rotate-90">
              <Plus size={15} strokeWidth={2.5} />
            </span>
            Templates
          </Link>
          <SyncButton />
          <DownloadButton />
          <MoreMenu />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
