export type TemplateId = "modern" | "classic" | "minimal" | "compact";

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
];

export const defaultTemplateId: TemplateId = "modern";

/** Preset swatches offered in the accent color picker. Only Modern and
 * Compact use an accent color — Classic and Minimal are deliberately
 * monochrome and ignore this. */
export const accentColorPresets: string[] = [
  "#2563eb", // blue (Modern's original default)
  "#4f46e5", // indigo (Compact's original default)
  "#0d9488", // teal
  "#059669", // emerald
  "#d97706", // amber
  "#e11d48", // rose
  "#7c3aed", // violet
  "#0f172a", // near-black / monochrome
];

export const defaultAccentColor = accentColorPresets[0];
