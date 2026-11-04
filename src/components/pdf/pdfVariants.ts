import { TemplateId } from "@/lib/templates";

export interface PdfVariant {
  page: { paddingHorizontal: number; paddingVertical: number; fontFamily: string };
  /** Default accent color used for borders/highlights. Only applied when
   * `accentable` is true — the renderer swaps it for the user's chosen
   * color there, and ignores it entirely otherwise. */
  accentColor: string;
  /** Whether this template's accent color follows the user's choice.
   * Classic and Minimal are deliberately monochrome and ignore it. */
  accentable: boolean;
  /** "inline" puts the job title on the same line as the name. */
  headerLayout: "stacked" | "inline";
  header: {
    align: "center" | "flex-start";
    textAlign: "center" | "left";
    borderTop: boolean;
    borderBottom: boolean;
    borderWidth: number;
    marginBottom: number;
    paddingTop: number;
    paddingBottom: number;
  };
  name: { fontSize: number; fontFamily: string; letterSpacing: number; uppercase: boolean };
  jobTitle: { fontSize: number; fontFamily: string; marginTop: number; color: string };
  contact: { fontSize: number; marginTop: number };
  sectionTitle: {
    fontSize: number;
    fontFamily: string;
    uppercase: boolean;
    textAlign: "left" | "center";
    letterSpacing: number;
    marginBottom: number;
    /** How the section heading carries the accent color when `accentable`
     * is true: an underline, or the heading text itself. "none" for the
     * monochrome templates. */
    accentMode: "border-bottom" | "text" | "none";
  };
  sectionGap: number;
  itemTitle: { fontSize: number; fontFamily: string };
  itemDate: { fontSize: number; fontFamily: string };
  itemSubtitle: { fontSize: number; fontFamily: string };
  body: { fontSize: number; lineHeight: number; fontFamily: string };
  entryGap: number;
}

export const pdfVariants: Record<TemplateId, PdfVariant> = {
  modern: {
    page: { paddingHorizontal: 48, paddingVertical: 40, fontFamily: "Helvetica" },
    accentColor: "#2563eb",
    accentable: true,
    headerLayout: "stacked",
    header: {
      align: "center",
      textAlign: "center",
      borderTop: false,
      borderBottom: true,
      borderWidth: 2,
      marginBottom: 14,
      paddingTop: 0,
      paddingBottom: 10,
    },
    name: { fontSize: 18, fontFamily: "Helvetica-Bold", letterSpacing: 0.5, uppercase: true },
    jobTitle: { fontSize: 10.5, fontFamily: "Helvetica-Bold", marginTop: 2, color: "#2563eb" },
    contact: { fontSize: 9, marginTop: 6 },
    sectionTitle: {
      fontSize: 11,
      fontFamily: "Helvetica-Bold",
      uppercase: true,
      textAlign: "left",
      letterSpacing: 1,
      marginBottom: 6,
      accentMode: "border-bottom",
    },
    sectionGap: 12,
    itemTitle: { fontSize: 10.5, fontFamily: "Helvetica-Bold" },
    itemDate: { fontSize: 9, fontFamily: "Helvetica" },
    itemSubtitle: { fontSize: 9, fontFamily: "Helvetica" },
    body: { fontSize: 9.8, lineHeight: 1.4, fontFamily: "Helvetica" },
    entryGap: 8,
  },
  classic: {
    page: { paddingHorizontal: 50, paddingVertical: 42, fontFamily: "Times-Roman" },
    accentColor: "#0f172a",
    accentable: false,
    headerLayout: "stacked",
    header: {
      align: "center",
      textAlign: "center",
      borderTop: true,
      borderBottom: true,
      borderWidth: 1.5,
      marginBottom: 16,
      paddingTop: 10,
      paddingBottom: 10,
    },
    name: { fontSize: 20, fontFamily: "Times-Bold", letterSpacing: 2, uppercase: true },
    jobTitle: { fontSize: 10.5, fontFamily: "Times-Italic", marginTop: 3, color: "#334155" },
    contact: { fontSize: 9, marginTop: 7 },
    sectionTitle: {
      fontSize: 11.5,
      fontFamily: "Times-Bold",
      uppercase: true,
      textAlign: "center",
      letterSpacing: 2.5,
      marginBottom: 7,
      accentMode: "border-bottom",
    },
    sectionGap: 13,
    itemTitle: { fontSize: 11, fontFamily: "Times-Bold" },
    itemDate: { fontSize: 9.5, fontFamily: "Times-Italic" },
    itemSubtitle: { fontSize: 9.5, fontFamily: "Times-Italic" },
    body: { fontSize: 10, lineHeight: 1.42, fontFamily: "Times-Roman" },
    entryGap: 9,
  },
  minimal: {
    page: { paddingHorizontal: 54, paddingVertical: 48, fontFamily: "Helvetica" },
    accentColor: "#94a3b8",
    accentable: false,
    headerLayout: "stacked",
    header: {
      align: "flex-start",
      textAlign: "left",
      borderTop: false,
      borderBottom: false,
      borderWidth: 0,
      marginBottom: 22,
      paddingTop: 0,
      paddingBottom: 0,
    },
    name: { fontSize: 20, fontFamily: "Helvetica", letterSpacing: 0.8, uppercase: false },
    jobTitle: { fontSize: 10, fontFamily: "Helvetica", marginTop: 3, color: "#64748b" },
    contact: { fontSize: 9, marginTop: 7 },
    sectionTitle: {
      fontSize: 11,
      fontFamily: "Helvetica-Bold",
      uppercase: true,
      textAlign: "left",
      letterSpacing: 2,
      marginBottom: 8,
      accentMode: "none",
    },
    sectionGap: 18,
    itemTitle: { fontSize: 10.5, fontFamily: "Helvetica-Bold" },
    itemDate: { fontSize: 9, fontFamily: "Helvetica" },
    itemSubtitle: { fontSize: 9, fontFamily: "Helvetica" },
    body: { fontSize: 9.8, lineHeight: 1.5, fontFamily: "Helvetica" },
    entryGap: 10,
  },
  compact: {
    page: { paddingHorizontal: 36, paddingVertical: 22, fontFamily: "Helvetica" },
    accentColor: "#4f46e5",
    accentable: true,
    headerLayout: "inline",
    header: {
      align: "flex-start",
      textAlign: "left",
      borderTop: false,
      borderBottom: true,
      borderWidth: 2,
      marginBottom: 7,
      paddingTop: 0,
      paddingBottom: 5,
    },
    name: { fontSize: 13, fontFamily: "Helvetica-Bold", letterSpacing: 0.2, uppercase: false },
    jobTitle: { fontSize: 9, fontFamily: "Helvetica-Bold", marginTop: 0, color: "#4f46e5" },
    contact: { fontSize: 8, marginTop: 2 },
    sectionTitle: {
      fontSize: 9.5,
      fontFamily: "Helvetica-Bold",
      uppercase: true,
      textAlign: "left",
      letterSpacing: 0.6,
      marginBottom: 3,
      accentMode: "text",
    },
    sectionGap: 7,
    itemTitle: { fontSize: 9.5, fontFamily: "Helvetica-Bold" },
    itemDate: { fontSize: 8, fontFamily: "Helvetica" },
    itemSubtitle: { fontSize: 8, fontFamily: "Helvetica" },
    body: { fontSize: 8.7, lineHeight: 1.3, fontFamily: "Helvetica" },
    entryGap: 5,
  },
};
