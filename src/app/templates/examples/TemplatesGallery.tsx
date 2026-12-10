"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useNavigate } from "@/components/nav/useNavigate";
import {
  ArrowLeft,
  Briefcase,
  Camera,
  Check,
  Eye,
  FileText,
  GraduationCap,
  Loader2,
  X,
} from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import {
  resumeTemplates,
  templateCategories,
  type ResumeTemplate,
  type TemplateCategory,
} from "@/lib/resumeTemplates";
import { templateOptions } from "@/lib/templates";
import { isResumeNonEmpty } from "@/lib/resumeContent";
import { updateResume } from "@/lib/cloud/resumeApi";
import { useCloudAutosave } from "@/hooks/useCloudAutosave";
import { ResumePreview } from "@/components/preview/ResumePreview";
import { PhotoUploader } from "@/components/editor/PhotoUploader";
import { useDialogs } from "@/components/ui/DialogProvider";
import { trackEvent } from "@/lib/analytics";
import { BUILDER_PATH, builderHref } from "@/lib/routes";

type Filter = "all" | TemplateCategory;

const LAYOUT_NAME = Object.fromEntries(templateOptions.map((t) => [t.id, t.name]));

// 8.5in at 96dpi — ResumePreview's natural width.
const PAGE_WIDTH_PX = 816;

// Renders a full-size ResumePreview and scales it down to fit its box, the
// way template galleries show a real page instead of a static screenshot.
function ScaledPreview({
  template,
  photo,
}: {
  template: ResumeTemplate;
  photo: string | undefined;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const update = () => setScale(box.clientWidth / PAGE_WIDTH_PX);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const resume = {
    ...template.resume,
    personalInfo: {
      ...template.resume.personalInfo,
      photo: template.photo ? photo : undefined,
      showPhoto: template.photo,
    },
  };

  return (
    <div
      ref={boxRef}
      className="relative aspect-[8.5/11] w-full overflow-hidden bg-white"
    >
      <div
        className="pointer-events-none absolute left-0 top-0 origin-top-left"
        style={{ width: PAGE_WIDTH_PX, transform: `scale(${scale})` }}
      >
        <ResumePreview
          resume={resume}
          templateId={template.layout}
          sectionOrder={template.sectionOrder}
          headingOverrides={template.headingOverrides}
          readOnly
          elementId={null}
          placeholderPhoto={template.photo}
        />
      </div>
    </div>
  );
}

function TemplateCard({
  template,
  photo,
  onUse,
  onPreview,
  busy,
}: {
  template: ResumeTemplate;
  photo: string | undefined;
  onUse: () => void;
  onPreview: () => void;
  busy: boolean;
}) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-lg">
      <div className="relative border-b border-slate-200 bg-slate-100 p-3">
        <div className="overflow-hidden rounded shadow-md">
          <ScaledPreview template={template} photo={photo} />
        </div>
        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-slate-900/0 opacity-0 transition-all group-hover:bg-slate-900/40 group-hover:opacity-100 group-focus-within:bg-slate-900/40 group-focus-within:opacity-100">
          <button
            type="button"
            onClick={onPreview}
            className="flex items-center gap-1.5 rounded-md bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow hover:bg-slate-50"
          >
            <Eye size={15} /> Preview
          </button>
          <button
            type="button"
            onClick={onUse}
            disabled={busy}
            className="flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white shadow hover:bg-slate-800 disabled:opacity-60"
          >
            Use template
          </button>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <h3 className="mr-1 text-base font-semibold text-slate-900">
            {template.name}
          </h3>
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
            ATS-friendly
          </span>
          {template.photo && (
            <span className="flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-700">
              <Camera size={11} /> Photo
            </span>
          )}
        </div>
        <p className="mt-1 text-xs font-medium text-slate-500">
          Best for: {template.bestFor}
        </p>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
          {template.description}
        </p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onUse}
            disabled={busy}
            className="flex-1 rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
          >
            Use template
          </button>
          <button
            type="button"
            onClick={onPreview}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Preview
          </button>
        </div>
      </div>
    </article>
  );
}

function PreviewDialog({
  template,
  photo,
  onClose,
  onUse,
  busy,
}: {
  template: ResumeTemplate;
  photo: string | undefined;
  onClose: () => void;
  onUse: (mode: "content" | "style") => void;
  busy: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="template-preview-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl md:flex-row"
      >
        <div className="flex-1 overflow-y-auto bg-slate-100 p-4 md:p-6">
          <div className="mx-auto max-w-[640px] shadow-md">
            <ScaledPreview template={template} photo={photo} />
          </div>
        </div>
        <aside className="flex w-full shrink-0 flex-col gap-4 border-t border-slate-200 p-5 md:w-80 md:border-l md:border-t-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {template.category === "freshers" ? "Freshers" : "Experienced"} ·{" "}
                {LAYOUT_NAME[template.layout]} layout
              </p>
              <h2
                id="template-preview-title"
                className="mt-1 text-xl font-bold text-slate-900"
              >
                {template.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
            >
              <X size={18} />
            </button>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            {template.description}
          </p>
          <ul className="space-y-1.5 text-sm text-slate-600">
            <li className="flex gap-2">
              <Check size={15} className="mt-0.5 shrink-0 text-emerald-600" />
              Single column, standard headings — parses cleanly in ATS
            </li>
            <li className="flex gap-2">
              <Check size={15} className="mt-0.5 shrink-0 text-emerald-600" />
              Section order tuned for{" "}
              {template.category === "freshers"
                ? "freshers: education and projects first"
                : "experienced hires: impact and experience first"}
            </li>
            {template.photo && (
              <li className="flex gap-2">
                <Check size={15} className="mt-0.5 shrink-0 text-emerald-600" />
                Passport-size photo slot (35 × 45 mm)
              </li>
            )}
          </ul>
          {template.photo && (
            <div className="rounded-lg border border-slate-200 p-3">
              <PhotoUploader compact />
            </div>
          )}
          <div className="mt-auto flex flex-col gap-2">
            <button
              type="button"
              onClick={() => onUse("content")}
              disabled={busy}
              className="flex items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {busy && <Loader2 size={15} className="animate-spin" />}
              Use with sample content
            </button>
            <button
              type="button"
              onClick={() => onUse("style")}
              disabled={busy}
              className="rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              Apply style to my resume
            </button>
            <p className="text-[11px] leading-snug text-slate-500">
              “Apply style” keeps everything you&apos;ve written and only changes
              the layout and photo setting.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function TemplatesGallery() {
  const navigate = useNavigate();
  const { confirm } = useDialogs();
  const applyTemplate = useResumeStore((s) => s.applyTemplate);
  const photo = useResumeStore((s) => s.resume.personalInfo.photo) || undefined;
  const activeResumeId = useResumeStore((s) => s.activeResumeId);
  const [filter, setFilter] = useState<Filter>("all");
  const [previewing, setPreviewing] = useState<ResumeTemplate | null>(null);
  const [busy, setBusy] = useState(false);

  // Keeps a photo uploaded here in sync when a cloud resume is open.
  useCloudAutosave();

  const editorHref = builderHref(activeResumeId);

  async function handleUse(template: ResumeTemplate, mode: "content" | "style") {
    const state = useResumeStore.getState();

    if (mode === "content") {
      const hasOwnContent =
        !state.isSamplePreview && isResumeNonEmpty(state.resume);
      if (state.activeResumeId) {
        const ok = await confirm({
          title: `Start a new draft from “${template.name}”?`,
          message:
            "Your synced resume stays safe in your account. The template opens as a new browser draft — press Sync to save it to your account.",
          confirmLabel: "Use template",
        });
        if (!ok) return;
      } else if (hasOwnContent) {
        const ok = await confirm({
          title: `Replace your resume with “${template.name}”?`,
          message:
            "This overwrites what's in the editor with the template's sample content. To keep your text and only change the look, use “Apply style to my resume” in Preview instead.",
          confirmLabel: "Replace",
          danger: true,
        });
        if (!ok) return;
      }
    }

    setBusy(true);
    applyTemplate(template, mode);
    trackEvent("template_used", { template: template.id, mode });

    if (mode === "style" && state.activeResumeId) {
      // The editor re-fetches the cloud resume when it mounts, so save the
      // new style first or it would be overwritten by the old copy.
      const current = useResumeStore.getState();
      try {
        await updateResume(state.activeResumeId, {
          data: current.resume,
          templateId: current.templateId,
          sectionOrder: current.sectionOrder,
          headingOverrides: current.headingOverrides,
        });
      } catch {
        // Autosave in the editor will retry on the next edit.
      }
      navigate(builderHref(state.activeResumeId), { label: "Applying the new look…" });
      return;
    }
    navigate(BUILDER_PATH, { label: "Opening the editor with your template…" });
  }

  const visibleCategories = templateCategories.filter(
    (c) => filter === "all" || c.id === filter
  );

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All templates", count: resumeTemplates.length },
    ...templateCategories.map((c) => ({
      id: c.id as Filter,
      label: c.label,
      count: resumeTemplates.filter((t) => t.category === c.id).length,
    })),
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-3 sm:px-6">
          <Link
            href={editorHref}
            className="flex items-center gap-2 text-slate-900 hover:text-slate-700"
          >
            <FileText size={20} />
            <span className="text-sm font-semibold">createfreeresume.com</span>
          </Link>
          <Link
            href={editorHref}
            className="flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft size={15} /> Back to builder
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Sample resumes
            </h1>
            <p className="mt-3 text-slate-600">
              Start from a filled-in example made for where you are in your career.
              Every one is single-column and ATS-friendly, comes with realistic
              content you can overwrite, and downloads as a clean PDF. Looking for
              an empty layout instead?{" "}
              <Link href="/templates" className="font-medium text-slate-900 underline underline-offset-4">
                Browse all templates
              </Link>
              .
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:w-[420px]">
            <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
              <Camera size={15} /> Your photo
              <span className="font-normal text-slate-500">
                — previews on photo templates
              </span>
            </p>
            <PhotoUploader compact />
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Template category"
          className="mt-8 flex flex-wrap gap-2"
        >
          {filters.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.id)}
                className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-slate-500"
                }`}
              >
                {f.id === "freshers" && <GraduationCap size={15} />}
                {f.id === "experienced" && <Briefcase size={15} />}
                {f.label}
                <span
                  className={`rounded-full px-1.5 text-xs ${
                    active ? "bg-white/20" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {f.count}
                </span>
              </button>
            );
          })}
        </div>

        {visibleCategories.map((category) => {
          const items = resumeTemplates.filter((t) => t.category === category.id);
          return (
            <section key={category.id} className="mt-10" aria-labelledby={`cat-${category.id}`}>
              <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2
                    id={`cat-${category.id}`}
                    className="flex items-center gap-2 text-xl font-bold text-slate-900"
                  >
                    {category.id === "freshers" ? (
                      <GraduationCap size={20} />
                    ) : (
                      <Briefcase size={20} />
                    )}
                    {category.label}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">{category.tagline}</p>
                </div>
                <ul className="grid grid-cols-1 gap-x-6 gap-y-1 text-xs text-slate-600 sm:grid-cols-2 md:max-w-xl">
                  {category.tips.map((tip) => (
                    <li key={tip} className="flex gap-1.5">
                      <Check size={13} className="mt-px shrink-0 text-emerald-600" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((template) => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    photo={photo}
                    busy={busy}
                    onPreview={() => setPreviewing(template)}
                    onUse={() => void handleUse(template, "content")}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </main>

      {previewing && (
        <PreviewDialog
          template={previewing}
          photo={photo}
          busy={busy}
          onClose={() => setPreviewing(null)}
          onUse={(mode) => void handleUse(previewing, mode)}
        />
      )}
    </div>
  );
}
