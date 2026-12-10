export type TemplateId =
  | "modern"
  | "classic"
  | "minimal"
  | "compact"
  | "executive"
  | "graduate"
  | "professional"
  | "traditional"
  | "chronological"
  | "technical"
  | "centered"
  | "banner"
  | "monochrome"
  | "universal"
  | "simple"
  | "clean"
  | "spacious";

export interface TemplateOption {
  id: TemplateId;
  name: string;
  description: string;
}

export const templateOptions: TemplateOption[] = [
  {
    id: "modern",
    name: "Modern",
    description: "Sans-serif, centered header, bold uppercase section headings.",
  },
  {
    id: "classic",
    name: "Classic",
    description: "Serif type, centered header, underlined section headings.",
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Sans-serif, left-aligned header, no dividers, extra whitespace.",
  },
  {
    id: "compact",
    name: "Compact",
    description: "Sans-serif, tighter spacing to fit more on a single page.",
  },
  {
    id: "executive",
    name: "Executive",
    description: "Serif headings, navy accent rules, left-aligned header.",
  },
  {
    id: "graduate",
    name: "Graduate",
    description: "Clean sans-serif with blue accent headings, left-aligned.",
  },
  {
    id: "professional",
    name: "Professional",
    description: "Serif name and headings in navy over a sans-serif body, centered header.",
  },
  {
    id: "traditional",
    name: "Traditional",
    description: "Serif type with section headings on light grey bands.",
  },
  {
    id: "chronological",
    name: "Chronological",
    description: "Sans-serif with green headings and dates that stand out.",
  },
  {
    id: "technical",
    name: "Technical",
    description: "Teal monospace headings with a left rule, tight spacing.",
  },
  {
    id: "centered",
    name: "Centered",
    description: "Centered header and spaced-out headings between two rules.",
  },
  {
    id: "banner",
    name: "Banner",
    description: "Name in white on a dark header band, sans-serif body.",
  },
  {
    id: "monochrome",
    name: "Monochrome",
    description: "Black only: a bold capital name and heavy black rules.",
  },
  {
    id: "universal",
    name: "Universal",
    description: "Neutral sans-serif with small grey headings under a thin rule.",
  },
  {
    id: "simple",
    name: "Simple",
    description: "Left-aligned and tightly spaced to fit on one page.",
  },
  {
    id: "clean",
    name: "Clean",
    description: "Serif type, no rules, letter-spaced headings and lots of white space.",
  },
  {
    id: "spacious",
    name: "Spacious",
    description: "Larger type and generous spacing for a two-page resume.",
  },
];

export const defaultTemplateId: TemplateId = "modern";
