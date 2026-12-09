"use client";

import { useState } from "react";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import { useEditorUi } from "@/store/editorUiStore";
import { sectionSummary } from "@/lib/sectionSummary";
import { defaultHeadings, type HeadingKey } from "@/lib/sectionHeadings";

/**
 * One section of the Write tab.
 *
 * With a sectionKey it's an accordion row (one open at a time, via
 * useEditorUi): closed it shows the section's name and a one-line summary
 * of what's in it; open it shows the form. Without a sectionKey it's a
 * plain, independently collapsible card (used outside the Write list).
 */
export function SectionCard({
  title,
  titleContent,
  description,
  action,
  dragHandle,
  tourId,
  sectionKey,
  children,
}: {
  title: string;
  titleContent?: React.ReactNode;
  description?: string;
  action?: React.ReactNode;
  dragHandle?: React.ReactNode;
  tourId?: string;
  sectionKey?: string;
  children: React.ReactNode;
}) {
  if (sectionKey) {
    return (
      <AccordionSection
        title={title}
        titleContent={titleContent}
        description={description}
        action={action}
        tourId={tourId}
        sectionKey={sectionKey}
      >
        {children}
      </AccordionSection>
    );
  }
  return (
    <PlainCard
      title={title}
      titleContent={titleContent}
      description={description}
      action={action}
      dragHandle={dragHandle}
      tourId={tourId}
    >
      {children}
    </PlainCard>
  );
}

function AccordionSection({
  title,
  titleContent,
  description,
  action,
  tourId,
  sectionKey,
  children,
}: {
  title: string;
  titleContent?: React.ReactNode;
  description?: string;
  action?: React.ReactNode;
  tourId?: string;
  sectionKey: string;
  children: React.ReactNode;
}) {
  const open = useEditorUi((s) => s.openSection === sectionKey);
  const toggle = useEditorUi((s) => s.toggleSection);
  const summary = useResumeStore((s) => sectionSummary(s.resume, sectionKey));
  const heading = useResumeStore((s) =>
    sectionKey in defaultHeadings
      ? (s.headingOverrides[sectionKey as HeadingKey] ?? defaultHeadings[sectionKey as HeadingKey])
      : title
  );

  return (
    <section
      data-tour={tourId}
      data-section-key={sectionKey}
      className={`scroll-mt-20 ${open ? "bg-slate-50/70" : "bg-white"}`}
    >
      {open ? (
        <div className="flex min-h-[56px] items-center gap-2 py-2 pl-4 pr-2">
          <div className="min-w-0 flex-1">
            {titleContent ?? (
              <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
            )}
          </div>
          {action}
          <button
            type="button"
            onClick={() => toggle(sectionKey)}
            aria-expanded
            aria-label={`Close ${heading}`}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink hover:bg-slate-100"
          >
            <ChevronUp size={18} aria-hidden />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => toggle(sectionKey)}
          aria-expanded={false}
          className="flex min-h-[56px] w-full items-center gap-3 py-2.5 pl-4 pr-3 text-left hover:bg-slate-50"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold text-ink">{heading}</span>
            <span className="block truncate text-[13px] text-graphite">
              {summary ?? "Not added yet"}
            </span>
          </span>
          {summary ? (
            <Check size={18} strokeWidth={2.4} className="shrink-0 text-emerald-700" aria-label="Has content" />
          ) : (
            <span className="shrink-0 rounded-full border border-rule px-2.5 py-1 text-[13px] font-semibold text-ink">
              Add
            </span>
          )}
          <ChevronDown size={18} className="shrink-0 text-slate-400" aria-hidden />
        </button>
      )}
      {open && (
        <div className="px-4 pb-5">
          {description && <p className="mb-3 text-[13px] leading-snug text-graphite">{description}</p>}
          {children}
        </div>
      )}
    </section>
  );
}

function PlainCard({
  title,
  titleContent,
  description,
  action,
  dragHandle,
  tourId,
  children,
}: {
  title: string;
  titleContent?: React.ReactNode;
  description?: string;
  action?: React.ReactNode;
  dragHandle?: React.ReactNode;
  tourId?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <section data-tour={tourId} className="rounded-xl border border-rule bg-white p-5">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="flex items-start gap-1.5">
          {dragHandle}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="flex items-start gap-1.5 text-left"
          >
            <ChevronDown
              size={16}
              className={`mt-0.5 shrink-0 text-slate-400 transition-transform ${open ? "" : "-rotate-90"}`}
            />
            <div>
              {titleContent ?? <h2 className="text-sm font-semibold text-ink">{title}</h2>}
              {description && open && <p className="mt-0.5 text-xs text-graphite">{description}</p>}
            </div>
          </button>
        </div>
        {action}
      </div>
      {open && children}
    </section>
  );
}
