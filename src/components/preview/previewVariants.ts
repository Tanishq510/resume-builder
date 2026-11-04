import { TemplateId } from "@/lib/templates";

export interface PreviewVariant {
  fontFamily: string;
  containerClass: string;
  /** "inline" puts the job title on the same line as the name (saves a line
   * of vertical space); "stacked" gives each its own line. */
  headerLayout: "stacked" | "inline";
  /** Whether this template's header border/job-title accent follows the
   * user's chosen accent color. Classic and Minimal are deliberately
   * monochrome and ignore it. */
  accentable: boolean;
  /** How the section heading carries the accent color when `accentable` is
   * true: an underline, or the heading text itself. "none" for the
   * monochrome templates. */
  sectionAccentMode: "border-bottom" | "text" | "none";
  headerWrapClass: string;
  nameClass: string;
  jobTitleClass: string;
  contactClass: string;
  sectionTitleClass: string;
  sectionGapClass: string;
  itemTitleClass: string;
  itemDateClass: string;
  itemSubtitleClass: string;
  bulletClass: string;
  paragraphClass: string;
}

export const previewVariants: Record<TemplateId, PreviewVariant> = {
  modern: {
    fontFamily: "Helvetica, Arial, sans-serif",
    containerClass: "px-10 py-10",
    headerLayout: "stacked",
    accentable: true,
    sectionAccentMode: "border-bottom",
    headerWrapClass: "mb-5 border-b-2 pb-3 text-center",
    nameClass: "text-2xl font-bold uppercase tracking-wide text-slate-900",
    jobTitleClass: "mt-0.5 text-sm font-medium",
    contactClass: "mt-1.5 text-xs text-slate-600",
    sectionTitleClass:
      "mb-2 inline-block border-b-2 pb-0.5 text-sm font-bold uppercase tracking-wider text-slate-900",
    sectionGapClass: "mb-4",
    itemTitleClass: "text-[13px] font-semibold text-slate-900",
    itemDateClass: "text-[11px] text-slate-500",
    itemSubtitleClass: "text-[11px] text-slate-500",
    bulletClass: "text-[12.5px] leading-relaxed text-slate-800",
    paragraphClass: "text-[13px] leading-relaxed text-slate-800",
  },
  classic: {
    fontFamily: "'Times New Roman', Times, serif",
    containerClass: "px-10 py-10",
    headerLayout: "stacked",
    accentable: false,
    sectionAccentMode: "none",
    headerWrapClass: "mb-5 border-y-2 border-slate-900 py-4 text-center",
    nameClass: "text-[26px] font-bold uppercase tracking-[0.15em] text-slate-900",
    jobTitleClass: "mt-1 text-sm italic text-slate-700",
    contactClass: "mt-2 text-xs tracking-wide text-slate-700",
    sectionTitleClass:
      "mb-2 border-b border-slate-900 pb-1 text-center text-sm font-bold uppercase tracking-[0.25em] text-slate-900",
    sectionGapClass: "mb-5",
    itemTitleClass: "text-[13.5px] font-bold text-slate-900",
    itemDateClass: "text-[11.5px] italic text-slate-600",
    itemSubtitleClass: "text-[11.5px] italic text-slate-600",
    bulletClass: "text-[12.5px] leading-relaxed text-slate-800",
    paragraphClass: "text-[13px] leading-relaxed text-slate-800",
  },
  minimal: {
    fontFamily: "Helvetica, Arial, sans-serif",
    containerClass: "px-12 py-12",
    headerLayout: "stacked",
    accentable: false,
    sectionAccentMode: "none",
    headerWrapClass: "mb-8 text-left",
    nameClass: "text-[28px] font-extralight tracking-wide text-slate-900",
    jobTitleClass: "mt-1 text-sm font-light text-slate-500",
    contactClass: "mt-2 text-xs text-slate-400",
    sectionTitleClass:
      "mb-3 text-[13px] font-semibold uppercase tracking-[0.25em] text-slate-400",
    sectionGapClass: "mb-7",
    itemTitleClass: "text-[13px] font-medium text-slate-900",
    itemDateClass: "text-[11px] text-slate-400",
    itemSubtitleClass: "text-[11px] text-slate-400",
    bulletClass: "text-[12.5px] leading-[1.7] text-slate-600",
    paragraphClass: "text-[13px] leading-[1.7] text-slate-600",
  },
  compact: {
    fontFamily: "Helvetica, Arial, sans-serif",
    containerClass: "px-7 py-5",
    headerLayout: "inline",
    accentable: true,
    sectionAccentMode: "text",
    headerWrapClass: "mb-2 border-b-2 pb-1.5 text-left",
    nameClass: "text-lg font-bold text-slate-900",
    jobTitleClass: "text-[11px] font-medium",
    contactClass: "mt-0.5 text-[10px] text-slate-500",
    sectionTitleClass: "mb-1 text-[12px] font-bold uppercase tracking-wide",
    sectionGapClass: "mb-2.5",
    itemTitleClass: "text-[12px] font-semibold text-slate-900",
    itemDateClass: "text-[10px] text-slate-500",
    itemSubtitleClass: "text-[10px] text-slate-500",
    bulletClass: "text-[11px] leading-snug text-slate-800",
    paragraphClass: "text-[12px] leading-snug text-slate-800",
  },
};
