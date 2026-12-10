"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { UserMenu } from "@/components/auth/UserMenu";
import { DownloadButton } from "@/components/DownloadButton";
import { MoreMenu } from "@/components/MoreMenu";
import { SyncButton } from "@/components/editor/SyncButton";

const CLOUD_STATUS: Record<string, { label: string; dot: string }> = {
  idle: { label: "Saved to your account", dot: "bg-emerald-600" },
  saving: { label: "Saving…", dot: "bg-amber-500" },
  saved: { label: "Saved to your account", dot: "bg-emerald-600" },
  error: { label: "Couldn't save, retrying", dot: "bg-red-600" },
};

/**
 * The editor's one-row header: what you're editing and whether it's saved,
 * then Download, More and your account. Phones get the same row with
 * shorter labels.
 *
 * The page's <h1> (the site name, linking home) stays visible for anyone not
 * editing a saved resume, which includes search engines.
 */
export function EditorHeader() {
  const isSamplePreview = useResumeStore((s) => s.isSamplePreview);
  const activeResumeId = useResumeStore((s) => s.activeResumeId);
  const activeResumeTitle = useResumeStore((s) => s.activeResumeTitle);
  const syncStatus = useResumeStore((s) => s.syncStatus);

  const status = activeResumeId
    ? CLOUD_STATUS[syncStatus] ?? CLOUD_STATUS.idle
    : isSamplePreview
      ? { label: "Sample resume. Edit anything to make it yours.", dot: "bg-amber-500" }
      : { label: "Saved in this browser", dot: "bg-amber-500" };

  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-white">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-2 px-3 sm:gap-3 sm:px-6">
        <FileText size={22} className="hidden shrink-0 text-ink sm:block" aria-hidden />
        <div className="min-w-0 flex-1 lg:flex lg:items-center lg:gap-4">
          <h1
            className={`truncate text-[14px] font-bold tracking-tight text-ink min-[400px]:text-[15px] lg:text-base ${
              activeResumeId ? "hidden lg:block" : ""
            }`}
          >
            <Link href="/" className="hover:underline hover:decoration-marker hover:decoration-[3px] hover:underline-offset-4">
              createfreeresume.com
            </Link>
          </h1>
          {activeResumeId && <div className="hidden h-7 w-px shrink-0 bg-rule lg:block" aria-hidden />}
          <div className="min-w-0">
            {activeResumeId && (
              <p className="truncate text-[15px] font-semibold text-ink">
                {activeResumeTitle ?? "Untitled resume"}
              </p>
            )}
            <p className="flex items-center gap-1.5 text-xs text-graphite" role="status">
              <span className={`h-[7px] w-[7px] shrink-0 rounded-full ${status.dot}`} aria-hidden />
              <span className="truncate">{status.label}</span>
            </p>
          </div>
        </div>
        {/* Phones get this as the Write tab's next step instead. */}
        <div className="hidden lg:block">
          <SyncButton />
        </div>
        <DownloadButton />
        <MoreMenu />
        <UserMenu />
      </div>
    </header>
  );
}
