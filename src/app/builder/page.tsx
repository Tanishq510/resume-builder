"use client";

import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { useEditorUi } from "@/store/editorUiStore";
import { CloudResumeLoader } from "@/components/cloud/CloudResumeLoader";
import { AccountAwarenessBanner } from "@/components/AccountAwarenessBanner";
import { EditorHeader } from "@/components/editor/shell/EditorHeader";
import { DesktopTabs, MobileTabBar } from "@/components/editor/shell/EditorTabs";
import { WriteTab } from "@/components/editor/shell/WriteTab";
import { DesignTab } from "@/components/editor/shell/DesignTab";
import { ImproveTab } from "@/components/editor/shell/ImproveTab";
import { PreviewPane } from "@/components/editor/shell/PreviewPane";
import { Onboarding } from "@/components/onboarding/Onboarding";

export default function BuilderPage() {
  const tab = useEditorUi((s) => s.tab);
  // Preview is a phone-only tab; desktop always shows the preview beside
  // the panel, so there it means Write.
  const panel = tab === "preview" ? "write" : tab;

  return (
    <div className="flex min-h-screen flex-col bg-desk">
      {/* Static cover for full page loads of /builder?resumeId=… (revealed by the
          inline script in layout.tsx before first paint). Same look as
          CloudResumeLoader's own loading screen, which replaces it. No
          "flex" class here: the stylesheet decides whether it displays. */}
      <div
        aria-hidden
        className="resume-boot-loader fixed inset-0 z-[60] flex-col items-center justify-center gap-3 bg-white"
      >
        <Loader2 size={28} className="animate-spin text-slate-400" />
        <p className="text-sm text-slate-500">Loading your resume…</p>
      </div>
      <Suspense fallback={null}>
        <CloudResumeLoader />
      </Suspense>
      <Onboarding />
      <AccountAwarenessBanner />
      <EditorHeader />
      <main id="editor-main" className="mx-auto w-full max-w-[1440px] flex-1 bg-desk px-3 pb-28 pt-3 sm:px-6 lg:grid lg:grid-cols-[minmax(380px,480px)_minmax(0,1fr)] lg:items-start lg:gap-8 lg:bg-transparent lg:pb-12 lg:pt-6">
        <div className={tab === "preview" ? "hidden lg:block" : ""}>
          <DesktopTabs />
          {panel === "write" && <WriteTab />}
          {panel === "design" && <DesignTab />}
          {panel === "improve" && <ImproveTab />}
        </div>
        <div
          className={`${
            tab === "preview" ? "" : "hidden"
          } lg:sticky lg:top-[88px] lg:block lg:max-h-[calc(100vh-104px)] lg:overflow-y-auto lg:pb-4`}
        >
          <PreviewPane />
        </div>
      </main>
      <MobileTabBar />

    </div>
  );
}
