"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, ChevronUp, GripVertical } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { templateOptions } from "@/lib/templates";
import { defaultHeadings } from "@/lib/sectionHeadings";
import { sectionSummary } from "@/lib/sectionSummary";
import { ResumePreview } from "@/components/preview/ResumePreview";
import { ScaledPage } from "@/components/preview/ScaledPage";
import { trackEvent } from "@/lib/analytics";

/** Design: how the resume looks. Template and section order. */
export function DesignTab() {
  return (
    <div className="space-y-3">
      <TemplatePicker />
      <SectionOrder />
    </div>
  );
}

function TemplatePicker() {
  const resume = useResumeStore((s) => s.resume);
  const templateId = useResumeStore((s) => s.templateId);
  const sectionOrder = useResumeStore((s) => s.sectionOrder);
  const headingOverrides = useResumeStore((s) => s.headingOverrides);
  const setTemplateId = useResumeStore((s) => s.setTemplateId);

  return (
    <section
      aria-labelledby="template-heading"
      data-tour="template-selector"
      className="rounded-xl border border-rule bg-white p-4"
    >
      <h2 id="template-heading" className="text-[15px] font-semibold text-ink">
        Template
      </h2>
      <p className="mt-0.5 text-[13px] text-graphite">
        Every template is one column with standard headings, so ATS read them all.
      </p>
      <div role="radiogroup" aria-labelledby="template-heading" className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {templateOptions.map((option) => {
          const selected = option.id === templateId;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => {
                setTemplateId(option.id);
                trackEvent("template_selected", { template: option.id, from: "design_tab" });
              }}
              className="group text-left"
            >
              <span
                className={`relative block overflow-hidden rounded-lg ${
                  selected ? "ring-2 ring-ink" : "ring-1 ring-rule group-hover:ring-slate-400"
                }`}
              >
                {/* Your own resume in this template, top of page one. */}
                <ScaledPage crop className="pointer-events-none">
                  <ResumePreview
                    resume={resume}
                    templateId={option.id}
                    sectionOrder={sectionOrder}
                    headingOverrides={headingOverrides}
                    readOnly
                    elementId={null}
                  />
                </ScaledPage>
                {selected && (
                  <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-white">
                    <Check size={12} strokeWidth={3} aria-hidden />
                  </span>
                )}
              </span>
              <span className={`mt-1.5 block text-[13px] ${selected ? "font-bold text-ink" : "font-medium text-slate-700"}`}>
                <span className={selected ? "marker" : ""}>{option.name}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5">
        <Link
          href="/templates"
          className="inline-flex min-h-10 items-center text-[13px] font-semibold text-ink underline underline-offset-[3px]"
        >
          Compare all {templateOptions.length} templates
        </Link>
        <Link
          href="/templates/examples"
          className="inline-flex min-h-10 items-center text-[13px] font-semibold text-ink underline underline-offset-[3px]"
        >
          Start from a sample resume
        </Link>
      </div>
    </section>
  );
}

function SectionOrder() {
  const resume = useResumeStore((s) => s.resume);
  const sectionOrder = useResumeStore((s) => s.sectionOrder);
  const headingOverrides = useResumeStore((s) => s.headingOverrides);
  const reorderSections = useResumeStore((s) => s.reorderSections);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);

  return (
    <section aria-labelledby="order-heading" className="overflow-hidden rounded-xl border border-rule bg-white">
      <div className="px-4 pb-2 pt-4">
        <h2 id="order-heading" className="text-[15px] font-semibold text-ink">
          Section order
        </h2>
        <p className="mt-0.5 text-[13px] text-graphite">
          Put what matters most for the job near the top. Personal details always come first.
        </p>
      </div>
      <ol className="divide-y divide-slate-100">
        {sectionOrder.map((id, index) => {
          const empty = sectionSummary(resume, id) === null;
          const name = headingOverrides[id] ?? defaultHeadings[id];
          return (
            <li
              key={id}
              draggable
              onDragStart={(e) => {
                setDragFrom(index);
                e.dataTransfer.effectAllowed = "move";
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(index);
              }}
              onDragLeave={() => setDragOver(null)}
              onDrop={(e) => {
                e.preventDefault();
                if (dragFrom !== null && dragFrom !== index) reorderSections(dragFrom, index);
                setDragFrom(null);
                setDragOver(null);
              }}
              onDragEnd={() => {
                setDragFrom(null);
                setDragOver(null);
              }}
              className={`flex min-h-[52px] items-center gap-2 py-1.5 pl-2 pr-2 ${
                dragOver === index && dragFrom !== index ? "bg-marker-soft" : ""
              } ${dragFrom === index ? "opacity-50" : ""}`}
            >
              <GripVertical size={18} className="hidden shrink-0 cursor-grab text-slate-400 sm:block" aria-hidden />
              <span className="min-w-0 flex-1 pl-1 sm:pl-0">
                <span className={`block text-sm font-semibold ${empty ? "text-graphite" : "text-ink"}`}>{name}</span>
                {empty && <span className="block text-xs text-graphite">Nothing added yet</span>}
              </span>
              <button
                type="button"
                aria-label={`Move ${name} up`}
                disabled={index === 0}
                onClick={() => reorderSections(index, index - 1)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-slate-100 disabled:opacity-25"
              >
                <ChevronUp size={18} aria-hidden />
              </button>
              <button
                type="button"
                aria-label={`Move ${name} down`}
                disabled={index === sectionOrder.length - 1}
                onClick={() => reorderSections(index, index + 1)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-slate-100 disabled:opacity-25"
              >
                <ChevronDown size={18} aria-hidden />
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
