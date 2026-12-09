"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, LayoutGrid, PenLine, TrendingUp } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { useAuth } from "@/components/auth/AuthProvider";
import { useEditorUi, type EditorTab } from "@/store/editorUiStore";
import { scoreResume } from "@/lib/resumeScore";

/** The score as a small highlighter badge, for signed-in users only (it's gated otherwise). */
function useScoreBadge(): number | null {
  const { user } = useAuth();
  const resume = useResumeStore((s) => s.resume);
  const isSamplePreview = useResumeStore((s) => s.isSamplePreview);
  const score = useMemo(() => scoreResume(resume).score, [resume]);
  return user && !isSamplePreview ? score : null;
}

function select(tab: EditorTab) {
  useEditorUi.getState().setTab(tab);
  // A new tab starts at its top, not wherever the last one was scrolled to.
  if (window.scrollY > 0) window.scrollTo({ top: 0 });
}

/** Desktop: tabs at the top of the left panel (the preview is always beside it). */
export function DesktopTabs() {
  const tab = useEditorUi((s) => s.tab);
  const badge = useScoreBadge();
  const current = tab === "preview" ? "write" : tab;
  const items: { id: EditorTab; label: string }[] = [
    { id: "write", label: "Write" },
    { id: "design", label: "Design" },
    { id: "improve", label: "Improve" },
  ];
  return (
    <nav
      aria-label="Editor"
      data-tour="editor-tabs"
      className="mb-3 hidden gap-1 rounded-xl border border-rule bg-white p-1 lg:flex"
    >
      {items.map((item) => {
        const on = item.id === current;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={on ? "page" : undefined}
            onClick={() => select(item.id)}
            className={`flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg text-sm ${
              on ? "bg-slate-100 font-bold text-ink" : "font-medium text-slate-600 hover:bg-slate-50"
            }`}
          >
            <span className={on ? "marker" : ""}>{item.label}</span>
            {item.id === "improve" && badge !== null && !on && (
              <span className="rounded-full bg-marker px-1.5 text-[11px] font-bold text-ink">{badge}</span>
            )}
          </button>
        );
      })}
    </nav>
  );
}

/** Phones: a bottom bar with Preview as its own tab. */
export function MobileTabBar() {
  const tab = useEditorUi((s) => s.tab);
  const badge = useScoreBadge();
  // Only while the editor is on screen: once you scroll down to the article
  // and footer below it, the bar steps aside instead of covering them.
  const [editorVisible, setEditorVisible] = useState(true);
  useEffect(() => {
    const main = document.getElementById("editor-main");
    if (!main) return;
    const observer = new IntersectionObserver(([entry]) => setEditorVisible(entry.isIntersecting), {
      rootMargin: "0px 0px -64px 0px",
    });
    observer.observe(main);
    return () => observer.disconnect();
  }, []);
  const items: { id: EditorTab; label: string; Icon: typeof PenLine }[] = [
    { id: "write", label: "Write", Icon: PenLine },
    { id: "design", label: "Design", Icon: LayoutGrid },
    { id: "improve", label: "Improve", Icon: TrendingUp },
    { id: "preview", label: "Preview", Icon: Eye },
  ];
  return (
    <nav
      aria-label="Editor"
      data-tour="editor-tabs"
      aria-hidden={editorVisible ? undefined : true}
      className={`fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-rule bg-white pb-[env(safe-area-inset-bottom)] transition-transform duration-200 lg:hidden ${
        editorVisible ? "" : "pointer-events-none translate-y-full"
      }`}
    >
      {items.map(({ id, label, Icon }) => {
        const on = id === tab;
        return (
          <button
            key={id}
            type="button"
            aria-current={on ? "page" : undefined}
            onClick={() => select(id)}
            data-tour={id === "preview" ? "preview" : undefined}
            className={`relative flex h-16 flex-col items-center justify-center gap-1 ${on ? "text-ink" : "text-slate-600"}`}
          >
            <Icon size={21} strokeWidth={on ? 2.3 : 2} aria-hidden />
            <span className={`text-xs ${on ? "marker font-bold" : "font-medium"}`}>{label}</span>
            {id === "improve" && badge !== null && (
              <span className="absolute left-1/2 top-2 ml-2 rounded-full bg-marker px-1.5 text-[10px] font-bold text-ink">
                {badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
