"use client";

import { useMemo } from "react";
import { ChevronRight } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { useAuth } from "@/components/auth/AuthProvider";
import { useEditorUi } from "@/store/editorUiStore";
import { scoreResume } from "@/lib/resumeScore";
import { scoreFixes } from "@/lib/scoreFixes";
import { SyncButton } from "@/components/editor/SyncButton";
import { trackEvent } from "@/lib/analytics";

/**
 * The single next thing to do, marked with the highlighter at the top of
 * Write. Signed out: save to an account (which also unlocks the score).
 * Signed in: the score's biggest fix, which opens the right section.
 */
export function NextStep() {
  const { user, loading } = useAuth();
  const resume = useResumeStore((s) => s.resume);
  const isSamplePreview = useResumeStore((s) => s.isSamplePreview);
  const activeResumeId = useResumeStore((s) => s.activeResumeId);
  const goToSection = useEditorUi((s) => s.goToSection);
  const setTab = useEditorUi((s) => s.setTab);
  const top = useMemo(() => scoreFixes(scoreResume(resume))[0] ?? null, [resume]);

  if (loading || isSamplePreview) return null;
  if (!resume.personalInfo.fullName.trim()) {
    return (
      <NextRow
        action="Start with your name and job title"
        onClick={() => goToSection("personal")}
      />
    );
  }
  // Desktop already has "Save to account" in the header.
  if (!user || !activeResumeId) return <SyncButton variant="row" className="lg:hidden" />;
  if (!top) return null;

  return (
    <NextRow
      action={top.action}
      gain={top.gain}
      onClick={() => {
        trackEvent("next_step_click", { check: top.id });
        if (top.section) goToSection(top.section);
        else setTab("improve");
      }}
    />
  );
}

function NextRow({ action, gain, onClick }: { action: string; gain?: number; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-11 w-full items-center gap-3 rounded-xl border border-rule bg-white px-4 py-2.5 text-left hover:border-slate-300"
    >
      <span className="text-[13px] text-graphite">Next</span>
      <span className="min-w-0 flex-1 text-sm font-semibold text-ink">
        <span className="marker">{action}</span>
      </span>
      {gain !== undefined && <span className="shrink-0 text-xs font-semibold text-marker-ink">+{gain}</span>}
      <ChevronRight size={16} className="shrink-0 text-graphite" aria-hidden />
    </button>
  );
}
