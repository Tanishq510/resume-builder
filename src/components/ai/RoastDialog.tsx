"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  Copy,
  Flame,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { trackEvent } from "@/lib/analytics";
import {
  ROAST_TONES,
  TONE_INFO,
  roastAsText,
  type RoastResponse,
  type RoastResult,
  type RoastSection,
  type RoastTone,
} from "@/lib/ai/roastShared";

type Phase = "pick" | "working" | "result";

const ERRORS: Record<string, string> = {
  upgrade_required: "Roasts are part of the paid plans.",
  limit_reached: "You've used all your roasts for now.",
  rate_limited: "That's a lot of roasts in a minute. Wait a moment and try again.",
  resume_too_short: "There isn't enough written yet to roast. Add a summary and a few bullet points first.",
  ai_failed: "The roast fizzled this time. You weren't charged for this attempt. Please try again.",
  server_misconfigured: "Roasts aren't available right now. Please try again later.",
  sign_in_required: "Please sign in again.",
  invalid_request: "Something went wrong reading your resume. Refresh and try again.",
};

// Full, literal class names (Tailwind only generates classes it can see).
const TONE_STYLE: Record<
  RoastTone,
  { flame: string; selected: string; chip: string; headline: string }
> = {
  soft: {
    flame: "text-amber-500",
    selected: "border-amber-400 bg-amber-50 ring-1 ring-amber-400",
    chip: "bg-amber-100 text-amber-800",
    headline: "border-amber-300",
  },
  hard: {
    flame: "text-orange-500",
    selected: "border-orange-400 bg-orange-50 ring-1 ring-orange-400",
    chip: "bg-orange-100 text-orange-800",
    headline: "border-orange-400",
  },
  brutal: {
    flame: "text-red-500",
    selected: "border-red-400 bg-red-50 ring-1 ring-red-400",
    chip: "bg-red-100 text-red-800",
    headline: "border-red-400",
  },
  hellfire: {
    flame: "text-red-700",
    selected: "border-red-700 bg-red-50 ring-1 ring-red-700",
    chip: "bg-red-700 text-white",
    headline: "border-red-700",
  },
};

const WORKING_LINES: Record<RoastTone, string[]> = {
  soft: ["Reading your resume with kind eyes…", "Finding the nicest way to say it…", "Polishing the compliments…"],
  hard: ["Skimming it like a recruiter would…", "Counting the numbers you left out…", "Sighing at the buzzwords…"],
  brutal: ["Sharpening the punchlines…", "Highlighting every buzzword…", "Writing jokes your resume deserves…"],
  hellfire: ["Lighting the fire…", "Filling the swear jar…", "No survivors, only fixes…"],
};

const SECTION_LABEL: Record<RoastSection, string> = {
  overall: "Overall",
  summary: "Summary",
  experience: "Experience",
  projects: "Projects",
  skills: "Skills",
  education: "Education",
  certificates: "Certificates",
  achievements: "Achievements",
};

function HeatMeter({ tone, size = 15 }: { tone: RoastTone; size?: number }) {
  const heat = TONE_INFO[tone].heat;
  return (
    <span className="flex items-center gap-0.5" aria-label={`Heat ${heat} of 4`}>
      {[1, 2, 3, 4].map((i) => (
        <Flame
          key={i}
          size={size}
          aria-hidden
          className={i <= heat ? TONE_STYLE[tone].flame : "text-slate-200"}
          fill={i <= heat ? "currentColor" : "none"}
        />
      ))}
    </span>
  );
}

export function RoastDialog({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState<Phase>("pick");
  const [tone, setTone] = useState<RoastTone>("hard");
  const [adultOk, setAdultOk] = useState(false);
  const [error, setError] = useState<{ code: string; limit?: number; days?: number } | null>(null);
  const [result, setResult] = useState<RoastResult | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [line, setLine] = useState(0);

  const busy = phase === "working";
  const close = () => {
    if (!busy) onClose();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  // Rotating status line while the roast is being written.
  useEffect(() => {
    if (phase !== "working") return;
    const t = setInterval(() => setLine((n) => n + 1), 2500);
    return () => clearInterval(t);
  }, [phase]);

  const needsConsent = TONE_INFO[tone].strongLanguage;
  const canRoast = !needsConsent || adultOk;

  async function roast() {
    if (!canRoast) return;
    setError(null);
    setLine(0);
    setPhase("working");
    const { resume } = useResumeStore.getState();
    trackEvent("roast_submit", { tone });
    try {
      const res = await fetch("/api/ai/roast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // The photo never leaves the browser for this.
        body: JSON.stringify({
          resume: { ...resume, personalInfo: { ...resume.personalInfo, photo: undefined } },
          tone,
        }),
      });
      const body = (await res.json().catch(() => ({ ok: false, error: "ai_failed" }))) as RoastResponse;
      if (!body.ok) {
        setError({ code: body.error, limit: body.limit, days: body.days });
        setPhase("pick");
        return;
      }
      setResult(body.result);
      setRemaining(body.remaining);
      setCopied(false);
      setPhase("result");
      trackEvent("roast_result", { tone, burns: body.result.burns.length, cached: body.cached });
    } catch {
      setError({ code: "ai_failed" });
      setPhase("pick");
    }
  }

  async function copy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(roastAsText(result));
      setCopied(true);
      trackEvent("roast_copy", { tone: result.tone });
    } catch {
      setCopied(false);
    }
  }

  const errorText =
    error &&
    (error.code === "limit_reached" && error.limit
      ? `You've used all ${error.limit} roasts for this ${error.days}-day period.`
      : (ERRORS[error.code] ?? ERRORS.ai_failed));

  return (
    <div
      className="animate-overlay-fade fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4"
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="roast-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[100dvh] w-full flex-col bg-white shadow-xl sm:max-h-[90vh] sm:max-w-xl sm:rounded-xl"
      >
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
          <h2 id="roast-title" className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Flame size={16} className="text-orange-500" fill="currentColor" aria-hidden />
            {phase === "result" && result ? `${TONE_INFO[result.tone].name} roast` : "Roast my resume"}
          </h2>
          <button
            type="button"
            onClick={close}
            disabled={busy}
            aria-label="Close"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
          >
            <X size={18} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {errorText && (
            <div role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
              {errorText}{" "}
              {(error?.code === "upgrade_required" || error?.code === "limit_reached") && (
                <Link href="/pricing" className="font-medium underline underline-offset-2">
                  See plans
                </Link>
              )}
            </div>
          )}

          {phase === "pick" && (
            <>
              <p className="text-sm text-slate-600">
                Pick the heat. Every burn comes with a fix you can use.
              </p>
              <div role="radiogroup" aria-label="Roast level" className="mt-3 space-y-2">
                {ROAST_TONES.map((t) => {
                  const info = TONE_INFO[t];
                  const selected = t === tone;
                  return (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setTone(t)}
                      className={`w-full rounded-lg border px-3.5 py-3 text-left transition ${
                        selected ? TONE_STYLE[t].selected : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <span className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900">{info.name}</span>
                          {info.strongLanguage && (
                            <span className="rounded-full bg-red-700 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                              Strong language
                            </span>
                          )}
                        </span>
                        <HeatMeter tone={t} />
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-600">{info.blurb}</span>
                      {selected && (
                        <span className="mt-2 block border-l-2 border-slate-300 pl-2 text-xs italic text-slate-500">
                          {info.sample}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {needsConsent && (
                <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3">
                  <p className="flex gap-2 text-sm font-medium text-red-800">
                    <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden />
                    Language warning: this roast swears a lot.
                  </p>
                  <p className="mt-1 pl-6 text-xs text-red-700">
                    It roasts your resume, never you. No slurs, nothing about who you are.
                  </p>
                  <label className="mt-2.5 flex items-start gap-2 pl-6 text-sm text-red-900">
                    <input
                      type="checkbox"
                      checked={adultOk}
                      onChange={(e) => setAdultOk(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-red-700"
                    />
                    I&apos;m 18 or older and okay with strong language
                  </label>
                </div>
              )}

              <p className="mt-4 flex gap-2 text-xs text-slate-500">
                <ShieldCheck size={15} className="mt-px shrink-0 text-slate-400" aria-hidden />
                Your work history and skills are sent to OpenAI to write the roast. Your name, contact
                details and photo are not. Your resume isn&apos;t changed.
              </p>
            </>
          )}

          {phase === "working" && (
            <div role="status" className="flex flex-col items-center gap-3 py-12 text-center">
              <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-orange-50">
                <Flame size={28} className={`${TONE_STYLE[tone].flame} animate-pulse`} fill="currentColor" aria-hidden />
              </span>
              <p className="text-sm font-medium text-slate-800">
                {WORKING_LINES[tone][line % WORKING_LINES[tone].length]}
              </p>
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <Loader2 size={13} className="animate-spin" aria-hidden /> Usually takes 10–20 seconds
              </p>
            </div>
          )}

          {phase === "result" && result && (
            <div className="space-y-5">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${TONE_STYLE[result.tone].chip}`}>
                    {TONE_INFO[result.tone].name}
                  </span>
                  <HeatMeter tone={result.tone} size={13} />
                </div>
                <p className={`mt-3 border-l-4 pl-3 text-lg font-semibold leading-snug text-slate-900 ${TONE_STYLE[result.tone].headline}`}>
                  {result.headline}
                </p>
                <p className="mt-2 text-sm text-slate-600">{result.verdict}</p>
              </div>

              <ol className="space-y-3">
                {result.burns.map((b, i) => (
                  <li key={i} className="rounded-lg border border-slate-200 p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      {SECTION_LABEL[b.section]}
                    </p>
                    {b.quote && (
                      <p className="mt-1.5 border-l-2 border-slate-200 pl-2 text-xs italic text-slate-500">
                        “{b.quote}”
                      </p>
                    )}
                    <p className="mt-1.5 text-sm text-slate-900">{b.burn}</p>
                    <div className="mt-2.5 rounded-md bg-emerald-50 px-3 py-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                        How to fix it
                      </p>
                      <p className="mt-0.5 text-sm text-emerald-900">{b.fix}</p>
                    </div>
                  </li>
                ))}
              </ol>

              {result.savingGraces.length > 0 && (
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <Sparkles size={14} className="text-emerald-600" aria-hidden /> Saving graces
                  </p>
                  <ul className="mt-1.5 space-y-1">
                    {result.savingGraces.map((g, i) => (
                      <li key={i} className="flex gap-2 text-sm text-slate-700">
                        <Check size={15} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden />
                        {g}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.closing && <p className="text-sm italic text-slate-600">{result.closing}</p>}

              {remaining !== null && (
                <p className="text-[11px] text-slate-500">
                  {remaining} roast{remaining === 1 ? "" : "s"} left in this period
                </p>
              )}
            </div>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 px-5 py-3">
          {phase === "result" ? (
            <>
              <button
                type="button"
                onClick={copy}
                className="mr-auto flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
                {copied ? "Copied" : "Copy roast"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setPhase("pick");
                }}
                className="flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw size={14} aria-hidden /> Another heat
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-md bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                Done
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={roast}
              disabled={busy || !canRoast}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {busy ? (
                <Loader2 size={15} className="animate-spin" aria-hidden />
              ) : (
                <Flame size={15} fill="currentColor" aria-hidden />
              )}
              {busy ? "Roasting…" : `Roast it · ${TONE_INFO[tone].name}`}
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
