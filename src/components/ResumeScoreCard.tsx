"use client";

import { useMemo, useState } from "react";
import { ChevronDown, CircleCheck, CircleAlert, Gauge, Lock } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { scoreResume } from "@/lib/resumeScore";
import { useAuth } from "@/components/auth/AuthProvider";
import { AuthTransitionOverlay } from "@/components/auth/AuthTransitionOverlay";
import { GoogleIcon } from "@/components/auth/GoogleIcon";
import { createClient } from "@/lib/supabase/client";
import { trackEvent } from "@/lib/analytics";

// Literal class strings so Tailwind picks them up.
const TONE = {
  Excellent: { ring: "#059669", text: "text-emerald-700", bg: "bg-emerald-50" },
  Good: { ring: "#2563eb", text: "text-blue-700", bg: "bg-blue-50" },
  Fair: { ring: "#d97706", text: "text-amber-700", bg: "bg-amber-50" },
  "Needs work": { ring: "#dc2626", text: "text-red-700", bg: "bg-red-50" },
} as const;

function ScoreRing({ score, color }: { score: number; color: string }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden className="shrink-0">
      <circle cx="28" cy="28" r={r} fill="none" stroke="#e2e8f0" strokeWidth="6" />
      <circle
        cx="28"
        cy="28"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - score / 100)}
        transform="rotate(-90 28 28)"
        style={{ transition: "stroke-dashoffset 400ms ease" }}
      />
      <text
        x="28"
        y="33"
        textAnchor="middle"
        className="fill-slate-900 text-[15px] font-bold"
      >
        {score}
      </text>
    </svg>
  );
}

export function ResumeScoreCard() {
  const resume = useResumeStore((s) => s.resume);
  const isSamplePreview = useResumeStore((s) => s.isSamplePreview);
  const [open, setOpen] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const { user } = useAuth();
  // Signed-out users see a blurred score and a sign-up prompt. The gate is
  // purely the `score-gated` CSS class (see globals.css) — drop it to undo.
  const gated = !user;
  const result = useMemo(() => scoreResume(resume), [resume]);
  const tone = TONE[result.grade];

  const todo = result.checks
    .filter((c) => c.points < c.maxPoints)
    .sort((a, b) => b.maxPoints - b.points - (a.maxPoints - a.points));
  const done = result.checks.filter((c) => c.points >= c.maxPoints);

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
    <div
      data-tour="resume-score"
      className={`mb-3 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm ${
        gated ? "score-gated" : ""
      }`}
    >
      {redirecting && <AuthTransitionOverlay message="Redirecting to Google…" />}
      <div className="score-gate-overlay absolute inset-0 z-10 items-center justify-between gap-3 bg-white/60 px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white">
            <Lock size={15} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">
              Your resume score is ready
            </p>
            <p className="text-xs text-slate-600">
              Sign up free to see your score and how to improve it.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleSignUp}
          className="flex shrink-0 items-center gap-2 rounded-md bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white">
            <GoogleIcon size={13} />
          </span>
          Sign up to see score
        </button>
      </div>
      <div className="score-gate-content" aria-hidden={gated || undefined}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 p-3 text-left"
      >
        <ScoreRing score={result.score} color={tone.ring} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 text-sm font-semibold text-slate-900">
              <Gauge size={15} /> Resume score
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${tone.bg} ${tone.text}`}
            >
              {result.grade}
            </span>
            {isSamplePreview && (
              <span className="text-[11px] text-slate-400">(sample data)</span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            {todo.length === 0
              ? "Every check passed — nice work."
              : `${todo.length} suggestion${todo.length === 1 ? "" : "s"} to improve · scored for ${
                  result.isFresher ? "a fresher" : "an experienced"
                } resume`}
          </p>
        </div>
        <ChevronDown
          size={16}
          className={`shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="max-h-72 overflow-y-auto border-t border-slate-100 px-3 pb-3 pt-2">
          {todo.length > 0 && (
            <ul className="space-y-2">
              {todo.map((c) => (
                <li key={c.id} className="flex gap-2 text-xs">
                  <CircleAlert size={14} className="mt-0.5 shrink-0 text-amber-500" />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2">
                      <span className="font-medium text-slate-800">{c.label}</span>
                      <span className="shrink-0 tabular-nums text-slate-400">
                        {c.points}/{c.maxPoints}
                      </span>
                    </div>
                    <p className="text-slate-500">{c.tip}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {done.length > 0 && (
            <ul className="mt-3 space-y-1 border-t border-slate-100 pt-2">
              {done.map((c) => (
                <li key={c.id} className="flex items-center gap-2 text-xs text-slate-500">
                  <CircleCheck size={13} className="shrink-0 text-emerald-600" />
                  {c.label}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-[11px] leading-snug text-slate-400">
            Based on completeness, ATS-safe structure and bullet quality. It
            doesn&apos;t check fit for a specific job description.
          </p>
        </div>
      )}
      </div>
    </div>
  );
}
