"use client";

import { useMemo, useState } from "react";
import { ChevronRight, CircleCheck, Lock } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { scoreResume } from "@/lib/resumeScore";
import { useAuth } from "@/components/auth/AuthProvider";
import { AuthTransitionOverlay } from "@/components/auth/AuthTransitionOverlay";
import { GoogleIcon } from "@/components/auth/GoogleIcon";
import { createClient } from "@/lib/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { scoreFixes } from "@/lib/scoreFixes";
import { useEditorUi } from "@/store/editorUiStore";

export function ResumeScoreCard() {
  const resume = useResumeStore((s) => s.resume);
  const isSamplePreview = useResumeStore((s) => s.isSamplePreview);
  const [redirecting, setRedirecting] = useState(false);
  const { user } = useAuth();
  // Signed-out users see a blurred score and a sign-up prompt. The gate is
  // purely the `score-gated` CSS class (see globals.css) — drop it to undo.
  const gated = !user;
  const result = useMemo(() => scoreResume(resume), [resume]);
  const fixes = useMemo(() => scoreFixes(result), [result]);
  const done = result.checks.filter((c) => c.points >= c.maxPoints);
  const goToSection = useEditorUi((st) => st.goToSection);
  const [showAll, setShowAll] = useState(false);
  const visibleFixes = showAll ? fixes : fixes.slice(0, 4);

  function handleSignUp() {
    trackEvent("score_gate_signup_click");
    setRedirecting(true);
    // Same return-to mechanism as the Sync button: DashboardClient sends
    // the user back here after the Google round-trip.
    sessionStorage.setItem(
      "postAuthReturnTo",
      `${window.location.pathname}${window.location.search}`
    );
    void createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  }

  return (
    <section
      data-tour="resume-score"
      aria-labelledby="score-heading"
      className={`relative overflow-hidden rounded-xl border border-rule bg-white ${
        gated ? "score-gated" : ""
      }`}
    >
      {redirecting && <AuthTransitionOverlay message="Redirecting to Google…" />}
      {/* Shown only while gated (display comes from .score-gated in globals.css). */}
      <div className="score-gate-overlay absolute inset-0 z-10 flex-col items-center justify-center gap-3 bg-white/70 p-5 text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-white">
          <Lock size={17} aria-hidden />
        </span>
        <div>
          <p className="text-[15px] font-semibold text-ink">Your resume score is ready</p>
          <p className="mt-0.5 text-[13px] text-graphite">
            Sign up free to see your score and what to fix first.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSignUp}
          className="flex min-h-11 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-semibold text-white hover:bg-ink-soft"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white">
            <GoogleIcon size={13} />
          </span>
          Sign up to see score
        </button>
      </div>

      <div className="score-gate-content p-4" aria-hidden={gated || undefined}>
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="score-heading" className="text-[15px] font-semibold text-ink">
            Resume score
          </h2>
          <span className="text-[13px] text-graphite">
            {isSamplePreview
              ? "sample data"
              : `scored as ${result.isFresher ? "a fresher" : "an experienced"} resume`}
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-[40px] font-bold leading-none tracking-tight tabular-nums text-ink">
            {result.score}
          </span>
          <span className="text-[15px] text-graphite">of 100, {result.grade.toLowerCase()}</span>
        </div>
        <div className="relative mt-3 h-2 rounded-full bg-slate-200" aria-hidden>
          <div
            className="h-2 rounded-full bg-ink transition-[width] duration-500"
            style={{ width: `${result.score}%` }}
          />
          <div className="absolute -top-1 left-[80%] h-4 w-0.5 bg-emerald-700" />
        </div>
        <p className="mt-1.5 text-xs text-graphite">Aim for 80 or more.</p>

        {fixes.length === 0 ? (
          <p className="mt-4 flex items-center gap-2 text-sm text-emerald-800">
            <CircleCheck size={16} aria-hidden /> Every check passed. Nice work.
          </p>
        ) : (
          <>
            <h3 className="mb-2 mt-4 text-sm font-semibold text-ink">Fix these first</h3>
            <ol className="space-y-2">
              {visibleFixes.map((f, i) => (
                <li key={f.id}>
                  <button
                    type="button"
                    disabled={!f.section}
                    onClick={() => {
                      if (!f.section) return;
                      trackEvent("score_fix_click", { check: f.id });
                      goToSection(f.section);
                    }}
                    className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left disabled:cursor-default ${
                      i === 0 ? "bg-marker-soft" : "bg-slate-100 hover:bg-slate-200/70"
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm leading-snug text-ink">{f.action}</span>
                      {showAll && <span className="mt-0.5 block text-xs text-graphite">{f.tip}</span>}
                    </span>
                    <span
                      className={`shrink-0 text-xs font-semibold ${i === 0 ? "text-marker-ink" : "text-graphite"}`}
                    >
                      +{f.gain}
                    </span>
                    {f.section && <ChevronRight size={16} className="shrink-0 text-graphite" aria-hidden />}
                  </button>
                </li>
              ))}
            </ol>
            {fixes.length > 4 && (
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                className="mt-2 min-h-10 text-[13px] font-semibold text-ink underline-offset-2 hover:underline"
              >
                {showAll ? "Show fewer" : `See all ${fixes.length} suggestions`}
              </button>
            )}
          </>
        )}

        {showAll && done.length > 0 && (
          <ul className="mt-3 space-y-1 border-t border-slate-100 pt-3">
            {done.map((c) => (
              <li key={c.id} className="flex items-center gap-2 text-xs text-graphite">
                <CircleCheck size={13} className="shrink-0 text-emerald-700" aria-hidden />
                {c.label}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-[11px] leading-snug text-graphite">
          Based on completeness, ATS-safe structure and bullet quality, not fit for a specific job.
        </p>
      </div>
    </section>
  );
}
