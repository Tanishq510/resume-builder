"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { useNavigate } from "@/components/nav/useNavigate";
import Link from "next/link";
import { Check, Loader2, ShieldCheck, X } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { createResume } from "@/lib/cloud/resumeApi";
import { trackEvent } from "@/lib/analytics";
import {
  JD_MAX_CHARS,
  JD_MIN_CHARS,
  applyTailorChanges,
  type TailorChange,
  type TailorResponse,
  type TailorResult,
} from "@/lib/ai/tailorShared";
import { builderHref } from "@/lib/routes";

type Phase = "input" | "working" | "review" | "saving";

const ERRORS: Record<string, string> = {
  upgrade_required: "Tailoring is part of the paid plans.",
  limit_reached: "You've used all your tailorings for now.",
  rate_limited: "That's a lot of requests in a minute. Wait a moment and try again.",
  job_description_too_short: `Paste the full job description (at least ${JD_MIN_CHARS} characters).`,
  job_description_too_long: `That's longer than ${JD_MAX_CHARS.toLocaleString()} characters. Paste just the role's description and requirements.`,
  ai_failed: "We couldn't tailor it this time. You weren't charged for this attempt. Please try again.",
  server_misconfigured: "Tailoring isn't available right now. Please try again later.",
  sign_in_required: "Please sign in again.",
  invalid_request: "Something went wrong reading your resume. Refresh and try again.",
};

/** Highlights "[add number]" so people replace it before sending. */
function WithPlaceholders({ text }: { text: string }) {
  const parts = text.split(/(\[add number\])/gi);
  return (
    <>
      {parts.map((p, i) =>
        /^\[add number\]$/i.test(p) ? (
          <mark key={i} className="rounded bg-amber-100 px-0.5 text-amber-900">
            {p}
          </mark>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        )
      )}
    </>
  );
}

export function TailorDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>("input");
  const [jd, setJd] = useState("");
  const [error, setError] = useState<{ code: string; limit?: number; days?: number } | null>(null);
  const [result, setResult] = useState<TailorResult | null>(null);
  const [accepted, setAccepted] = useState<Set<string>>(new Set());

  const busy = phase === "working" || phase === "saving";
  const close = () => {
    if (!busy) onClose();
  };

  // Escape closes, except while a paid request or a save is running.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  async function tailor() {
    setError(null);
    setPhase("working");
    const { resume } = useResumeStore.getState();
    trackEvent("tailor_submit", { jd_chars: jd.length });
    try {
      const res = await fetch("/api/ai/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // The photo never leaves the browser for this.
        body: JSON.stringify({
          resume: { ...resume, personalInfo: { ...resume.personalInfo, photo: undefined } },
          jobDescription: jd,
        }),
      });
      const body = (await res.json().catch(() => ({ ok: false, error: "ai_failed" }))) as TailorResponse;
      if (!body.ok) {
        setError({ code: body.error, limit: body.limit, days: body.days });
        setPhase("input");
        return;
      }
      setResult(body.result);
      // Nothing pre-selected: the user approves each change themselves.
      setAccepted(new Set());
      setPhase("review");
      trackEvent("tailor_result", {
        changes: body.result.changes.length,
        dropped: body.result.droppedCount,
        cached: body.cached,
      });
    } catch {
      setError({ code: "ai_failed" });
      setPhase("input");
    }
  }

  async function save() {
    if (!result) return;
    setPhase("saving");
    const state = useResumeStore.getState();
    const chosen = result.changes.filter((c) => accepted.has(c.id));
    const { resume, applied } = applyTailorChanges(state.resume, chosen);
    if (applied === 0) {
      setError({ code: "stale" });
      setPhase("review");
      return;
    }
    const target = [result.job.title, result.job.company && `at ${result.job.company}`]
      .filter(Boolean)
      .join(" ");
    const base = state.activeResumeTitle || state.resume.personalInfo.fullName || "Resume";
    try {
      const row = await createResume({
        title: `${base} – ${target || "tailored"}`.slice(0, 120),
        templateId: state.templateId,
        sectionOrder: state.sectionOrder,
        headingOverrides: state.headingOverrides,
        data: resume,
      });
      trackEvent("tailor_save", { applied });
      state.loadCloudResume(row);
      navigate(builderHref(row.id), { replace: true, label: "Opening your tailored resume…" });
      onClose();
    } catch {
      setError({ code: "save_failed" });
      setPhase("review");
    }
  }

  const grouped = useMemo(() => {
    const map = new Map<string, TailorChange[]>();
    for (const c of result?.changes ?? []) {
      const key =
        c.kind === "summary" ? "Summary" : c.kind === "skills_order" ? `Skills · ${c.groupName}` : c.entryLabel;
      map.set(key, [...(map.get(key) ?? []), c]);
    }
    return [...map.entries()];
  }, [result]);

  const toggle = (id: string) =>
    setAccepted((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const errorText =
    error &&
    (error.code === "limit_reached" && error.limit
      ? `You've used all ${error.limit} tailorings for this ${error.days}-day period.`
      : error.code === "stale"
        ? "Your resume changed since these suggestions were made. Run tailoring again."
        : error.code === "save_failed"
          ? "Couldn't save the new resume. Check your connection and try again."
          : (ERRORS[error.code] ?? ERRORS.ai_failed));

  return (
    <div
      className="animate-overlay-fade fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4"
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tailor-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[100dvh] w-full flex-col bg-white shadow-xl sm:max-h-[90vh] sm:max-w-2xl sm:rounded-xl"
      >
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
          <h2 id="tailor-title" className="text-sm font-semibold text-slate-900">
            {phase === "review" || phase === "saving"
              ? result?.job.title
                ? `Tailored for ${result.job.title}${result.job.company ? ` at ${result.job.company}` : ""}`
                : "Suggested changes"
              : "Tailor to a job"}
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

          {(phase === "input" || phase === "working") && (
            <>
              <label htmlFor="tailor-jd" className="text-sm font-medium text-slate-800">
                Job description
              </label>
              <textarea
                id="tailor-jd"
                value={jd}
                onChange={(e) => setJd(e.target.value.slice(0, JD_MAX_CHARS))}
                disabled={phase === "working"}
                rows={10}
                placeholder="Paste the full job post: responsibilities and requirements."
                className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none disabled:bg-slate-50"
              />
              <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                <span>{jd.trim().length < JD_MIN_CHARS ? `At least ${JD_MIN_CHARS} characters` : "Looks good"}</span>
                <span>
                  {jd.length.toLocaleString()} / {JD_MAX_CHARS.toLocaleString()}
                </span>
              </div>
              <p className="mt-3 flex gap-2 text-xs text-slate-500">
                <ShieldCheck size={15} className="mt-px shrink-0 text-slate-400" aria-hidden />
                Your work history and skills are sent to OpenAI to write suggestions. Your name, contact
                details and photo are not. Nothing changes until you approve it.
              </p>
            </>
          )}

          {phase === "working" && (
            <div role="status" className="mt-5 flex items-center gap-3 rounded-md bg-slate-50 px-4 py-3 text-sm text-slate-700">
              <Loader2 size={18} className="animate-spin text-slate-500" aria-hidden />
              Matching your resume to the job. This usually takes about 30 seconds.
            </div>
          )}

          {(phase === "review" || phase === "saving") && result && (
            <div className="space-y-5">
              {result.changes.length === 0 ? (
                <p className="text-sm text-slate-600">
                  Your resume already covers this job well. No rewrites suggested.
                </p>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-slate-600">
                    {accepted.size} of {result.changes.length} changes selected
                  </p>
                  <div className="flex gap-2 text-xs">
                    <button type="button" className="font-medium text-slate-700 underline underline-offset-2"
                      onClick={() => setAccepted(new Set(result.changes.map((c) => c.id)))}>
                      Select all
                    </button>
                    <button type="button" className="font-medium text-slate-700 underline underline-offset-2"
                      onClick={() => setAccepted(new Set())}>
                      Clear
                    </button>
                  </div>
                </div>
              )}

              {grouped.map(([label, changes]) => (
                <section key={label}>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</h3>
                  <ul className="space-y-2">
                    {changes.map((c) => {
                      const on = accepted.has(c.id);
                      return (
                        <li
                          key={c.id}
                          className={`rounded-lg border p-3 ${on ? "border-emerald-300 bg-emerald-50/40" : "border-slate-200"}`}
                        >
                          {c.kind === "skills_order" ? (
                            <p className="text-sm text-slate-800">
                              New order: <span className="font-medium">{c.after.join(", ")}</span>
                            </p>
                          ) : (
                            <>
                              {c.before && (
                                <p className="text-sm text-slate-400 line-through decoration-slate-300">{c.before}</p>
                              )}
                              <p className="mt-1 text-sm text-slate-900">
                                <WithPlaceholders text={c.after} />
                              </p>
                            </>
                          )}
                          {c.reason && <p className="mt-1.5 text-xs text-slate-500">{c.reason}</p>}
                          <button
                            type="button"
                            onClick={() => toggle(c.id)}
                            aria-pressed={on}
                            className={`mt-2 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
                              on ? "bg-emerald-600 text-white" : "border border-slate-300 text-slate-700"
                            }`}
                          >
                            {on ? <Check size={13} aria-hidden /> : null}
                            {on ? "Accepted" : "Accept"}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}

              {result.changes.some((c) => c.kind !== "skills_order" && /\[add number\]/i.test(c.after)) && (
                <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  Replace each <mark className="rounded bg-amber-100 px-0.5">[add number]</mark> with your real figure,
                  or remove it, before you send this resume.
                </p>
              )}

              {result.missingKeywords.length > 0 && (
                <section>
                  <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    The job mentions, your resume doesn&apos;t
                  </h3>
                  <p className="mb-2 text-xs text-slate-500">Add these yourself, only where they&apos;re true for you.</p>
                  <div className="flex flex-wrap gap-1.5">
                    {result.missingKeywords.map((k) => (
                      <span key={k} className="rounded-full border border-slate-300 px-2.5 py-0.5 text-xs text-slate-700">
                        {k}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {result.droppedCount > 0 && (
                <p className="text-xs text-slate-500">
                  We removed {result.droppedCount} suggestion{result.droppedCount === 1 ? "" : "s"} that would have
                  changed facts such as numbers, employers or skills.
                </p>
              )}
            </div>
          )}
        </div>

        <footer className="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3">
          {(phase === "input" || phase === "working") && (
            <button
              type="button"
              onClick={tailor}
              disabled={phase === "working" || jd.trim().length < JD_MIN_CHARS}
              className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {phase === "working" && <Loader2 size={15} className="animate-spin" aria-hidden />}
              {phase === "working" ? "Tailoring…" : "Tailor my resume"}
            </button>
          )}
          {(phase === "review" || phase === "saving") && result && (
            <>
              <button
                type="button"
                onClick={close}
                disabled={busy}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={save}
                disabled={busy || accepted.size === 0}
                className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {phase === "saving" && <Loader2 size={15} className="animate-spin" aria-hidden />}
                {phase === "saving" ? "Saving…" : `Save as new resume (${accepted.size})`}
              </button>
            </>
          )}
        </footer>
      </div>
    </div>
  );
}
