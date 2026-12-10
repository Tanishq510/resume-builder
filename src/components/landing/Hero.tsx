"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { ScaledPage } from "@/components/preview/ScaledPage";
import { ResumePreview } from "@/components/preview/ResumePreview";
import { useNavigate } from "@/components/nav/useNavigate";
import { useApplyLayout } from "@/components/templates/useApplyLayout";
import { useResumeStore } from "@/store/resumeStore";
import { sampleResume } from "@/lib/sampleData";
import { defaultSectionOrder } from "@/lib/sections";
import { scoreResume } from "@/lib/resumeScore";
import { builderHref } from "@/lib/routes";
import { catalogById } from "@/lib/templateCatalog";
import { trackEvent } from "@/lib/analytics";
import { useInProgressResume, usePrefersReducedMotion } from "./useInProgress";
import type { TemplateId } from "@/lib/templates";

const DEMO_TEMPLATES: TemplateId[] = ["modern", "classic", "banner", "technical", "executive"];
const RING = 2 * Math.PI * 22;

/** Counts up to `to` once, after a delay. Shows the final value right away for reduced motion. */
function useCountUp(to: number, delayMs: number, reduce: boolean) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const start = performance.now() + delayMs;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / 1100));
      setValue(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, delayMs, reduce]);
  return reduce ? to : value;
}

export function Hero() {
  const navigate = useNavigate();
  const { apply, busyId } = useApplyLayout();
  const reduce = usePrefersReducedMotion();
  const [name, setName] = useState("");
  const [tpl, setTpl] = useState<TemplateId>("modern");
  // A returning visitor with a resume in progress gets "Continue", not a
  // button that would restyle their work.
  const draft = useInProgressResume();
  const [leaving, setLeaving] = useState(false);
  const paperRef = useRef<HTMLDivElement>(null);

  const demo = useMemo(
    () => ({
      ...sampleResume,
      personalInfo: { ...sampleResume.personalInfo, fullName: name.trim() || sampleResume.personalInfo.fullName },
    }),
    [name]
  );
  const score = useMemo(() => scoreResume(demo).score, [demo]);
  const shownScore = useCountUp(score, 900, reduce);

  // The name on the page flashes like a highlighter when it changes.
  useEffect(() => {
    if (!name) return;
    const el = paperRef.current?.querySelector<HTMLElement>('[data-edit="personal.fullName"]');
    if (!el) return;
    el.classList.remove("field-flash");
    void el.offsetWidth;
    el.classList.add("field-flash");
    const t = window.setTimeout(() => el.classList.remove("field-flash"), 1600);
    return () => window.clearTimeout(t);
  }, [name, tpl]);

  function start() {
    if (draft) {
      setLeaving(true);
      navigate(builderHref(draft.resumeId), { label: "Opening your resume…" });
      return;
    }
    const trimmed = name.trim();
    if (trimmed) useResumeStore.getState().updatePersonalInfo({ fullName: trimmed });
    trackEvent("landing_start", { template: tpl, typed_name: Boolean(trimmed) });
    void apply(tpl, "landing_hero");
  }

  const busy = leaving || busyId !== null;

  return (
    <section className="relative overflow-hidden bg-white">
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:gap-14 lg:pb-20 lg:pt-14">
        <div>
          <h1 className="land-rise text-[44px] font-extrabold leading-[0.98] tracking-[-0.045em] text-ink sm:text-[58px] xl:text-[62px]">
            A resume that software and recruiters can both read.
          </h1>
          <p className="land-rise mt-6 max-w-[34rem] text-lg leading-relaxed text-ink-soft [animation-delay:90ms]">
            Free, with no sign-up. Pick one of 17 one-column templates, fill it in on your phone or laptop,
            and download a PDF with no watermark.
          </p>
          <div className="land-rise mt-9 flex flex-col gap-3 [animation-delay:180ms] sm:flex-row">
            <button
              type="button"
              onClick={start}
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-7 py-4 text-base font-semibold text-white shadow-[0_14px_30px_-14px_rgba(23,33,58,0.7)] transition hover:-translate-y-0.5 hover:bg-ink-soft active:translate-y-0 active:scale-[0.99] disabled:opacity-75"
            >
              {busy && <Loader2 size={18} className="animate-spin" aria-hidden />}
              {draft ? "Continue your resume" : "Start my resume"}
            </button>
            <a
              href="#templates"
              className="inline-flex items-center justify-center rounded-xl border border-rule px-7 py-4 text-base font-semibold text-ink transition hover:border-ink/25 hover:bg-desk"
            >
              Browse templates
            </a>
          </div>
          <ul className="land-rise mt-8 grid gap-2 text-[15px] text-ink-soft [animation-delay:270ms] sm:grid-cols-2">
            {["No account needed to download", "Import your old resume", "Saved in your browser as you type", "Works on any phone"].map((x) => (
              <li key={x} className="flex items-center gap-2.5">
                <Check size={16} strokeWidth={2.5} className="text-ink" aria-hidden />
                {x}
              </li>
            ))}
          </ul>
        </div>

        {/* The live demo: the real template engine, the visitor's own name. */}
        <div className="relative">
          <div className="relative rounded-[32px] bg-desk px-5 pb-16 pt-32 sm:px-12 sm:pb-16 sm:pt-32">
            <div className="float-in absolute left-4 right-4 top-5 rounded-2xl bg-white p-3 shadow-[0_18px_40px_-20px_rgba(23,33,58,0.45)] ring-1 ring-ink/5 [animation-delay:500ms] sm:left-8 sm:right-auto sm:top-6 sm:w-[300px]">
              <label htmlFor="demo-name" className="block px-1 text-[13px] font-semibold text-graphite">
                Try it: type your name
              </label>
              <input
                id="demo-name"
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 40))}
                placeholder={sampleResume.personalInfo.fullName}
                autoComplete="name"
                className="mt-1 h-11 w-full rounded-lg border border-rule px-3 text-[16px] text-ink placeholder:text-graphite/70 focus:border-ink focus:outline-none focus:ring-4 focus:ring-marker/60"
              />
            </div>

            <div className="mx-auto max-w-[440px] -rotate-[1.5deg]">
              <div className="paper-drop [animation-delay:200ms]">
                <div
                  key={tpl}
                  ref={paperRef}
                  inert
                  className="paper-swap pointer-events-none overflow-hidden rounded-[4px] shadow-[0_40px_80px_-34px_rgba(23,33,58,0.6)] ring-1 ring-ink/5"
                >
                  <ScaledPage crop>
                    <ResumePreview
                      resume={demo}
                      templateId={tpl}
                      sectionOrder={defaultSectionOrder}
                      headingOverrides={{}}
                      elementId={null}
                    />
                  </ScaledPage>
                </div>
              </div>
            </div>

            <div
              className="float-in absolute -right-2 top-24 hidden items-center gap-3 rounded-2xl bg-white py-2.5 pl-2.5 pr-4 shadow-[0_18px_40px_-20px_rgba(23,33,58,0.45)] ring-1 ring-ink/5 [animation-delay:800ms] sm:flex lg:-right-6"
              aria-label={`Resume score ${score} out of 100`}
            >
              <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden className="-rotate-90">
                <circle cx="26" cy="26" r="22" fill="none" stroke="var(--color-desk)" strokeWidth="5" />
                <circle
                  cx="26"
                  cy="26"
                  r="22"
                  fill="none"
                  stroke="var(--color-marker)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={RING}
                  strokeDashoffset={RING * (1 - shownScore / 100)}
                />
              </svg>
              <div>
                <p className="text-[22px] font-extrabold leading-none tabular-nums text-ink">{shownScore}</p>
                <p className="mt-1 text-xs font-medium text-graphite">Resume score</p>
              </div>
            </div>

            <div
              role="radiogroup"
              aria-label="Template for the demo"
              className="float-in absolute bottom-4 left-1/2 flex max-w-[calc(100%-2rem)] -translate-x-1/2 gap-1 overflow-x-auto rounded-full bg-white p-1 shadow-[0_18px_40px_-20px_rgba(23,33,58,0.45)] ring-1 ring-ink/5 [animation-delay:1000ms]"
            >
              {DEMO_TEMPLATES.map((id) => {
                const on = id === tpl;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setTpl(id)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                      on ? "bg-ink text-white" : "text-ink-soft hover:bg-desk hover:text-ink"
                    }`}
                  >
                    {catalogById[id].name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
