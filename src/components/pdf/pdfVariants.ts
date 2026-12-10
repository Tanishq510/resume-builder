import { TemplateId } from "@/lib/templates";

export interface PdfVariant {
  page: { paddingHorizontal: number; paddingVertical: number; fontFamily: string };
  header: {
    align: "center" | "flex-start";
    textAlign: "center" | "left";
    borderBottom: boolean;
    borderWidth: number;
    marginBottom: number;
    paddingBottom: number;
    /** A filled band behind the header (Banner). */
    background?: string;
    /** Run the band edge to edge, past the page margins. */
    bleed?: boolean;
    paddingTop?: number;
    /** Name colour on a filled band; job title and contact use subtleColor. */
    textColor?: string;
    subtleColor?: string;
    /** Rule colour when it should differ from the accent. */
    borderColor?: string;
  };
  name: { fontSize: number; fontFamily: string; letterSpacing: number; uppercase?: boolean };
  jobTitle: {
    fontSize: number;
    fontFamily: string;
    marginTop: number;
    uppercase?: boolean;
    letterSpacing?: number;
    color?: string;
  };
  contact: { fontSize: number; marginTop: number };
  sectionTitle: {
    fontSize: number;
    fontFamily: string;
    uppercase: boolean;
    borderBottom: boolean;
    marginBottom: number;
    letterSpacing: number;
    align?: "left" | "center";
    /** Grey band behind the heading (Traditional). */
    background?: string;
    paddingHorizontal?: number;
    paddingVertical?: number;
    borderTop?: boolean;
    /** A rule down the left edge, in points (Technical). */
    borderLeft?: number;
    borderWidth?: number;
    borderColor?: string;
    color?: string;
  };
  sectionGap: number;
  itemTitle: { fontSize: number; fontFamily: string };
  itemDate: { fontSize: number; fontFamily: string; color?: string; background?: string };
  itemSubtitle: { fontSize: number; fontFamily: string };
  body: { fontSize: number; lineHeight: number; fontFamily: string };
  entryGap: number;
  // Optional brand colour for the name, section titles and rules. Templates
  // without one use the default slate palette.
  accent?: string;
}

export const pdfVariants: Record<TemplateId, PdfVariant> = {
  modern: {
    page: { paddingHorizontal: 48, paddingVertical: 40, fontFamily: "Helvetica" },
    header: {
      align: "center",
      textAlign: "center",
      borderBottom: true,
      borderWidth: 1,
      marginBottom: 12,
      paddingBottom: 10,
    },
    name: { fontSize: 18, fontFamily: "Helvetica-Bold", letterSpacing: 0.5 },
    jobTitle: { fontSize: 10.5, fontFamily: "Helvetica", marginTop: 2 },
    contact: { fontSize: 9, marginTop: 6 },
    sectionTitle: {
      fontSize: 9.5,
      fontFamily: "Helvetica-Bold",
      uppercase: true,
      borderBottom: false,
      marginBottom: 5,
      letterSpacing: 1,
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
    header: {
      align: "center",
      textAlign: "center",
      borderBottom: true,
      borderWidth: 1.5,
      marginBottom: 14,
      paddingBottom: 10,
    },
    name: { fontSize: 20, fontFamily: "Times-Bold", letterSpacing: 0.3 },
    jobTitle: { fontSize: 10.5, fontFamily: "Times-Italic", marginTop: 2 },
    contact: { fontSize: 9, marginTop: 6 },
    sectionTitle: {
      fontSize: 10.5,
      fontFamily: "Times-Bold",
      uppercase: true,
      borderBottom: true,
      marginBottom: 6,
      letterSpacing: 0.5,
    },
    sectionGap: 13,
    itemTitle: { fontSize: 11, fontFamily: "Times-Bold" },
    itemDate: { fontSize: 9.5, fontFamily: "Times-Italic" },
    itemSubtitle: { fontSize: 9.5, fontFamily: "Times-Italic" },
    body: { fontSize: 10, lineHeight: 1.42, fontFamily: "Times-Roman" },
    entryGap: 9,
  },
  minimal: {
    page: { paddingHorizontal: 50, paddingVertical: 44, fontFamily: "Helvetica" },
    header: {
      align: "flex-start",
      textAlign: "left",
      borderBottom: false,
      borderWidth: 0,
      marginBottom: 16,
      paddingBottom: 0,
    },
    name: { fontSize: 19, fontFamily: "Helvetica", letterSpacing: 0.8 },
    jobTitle: { fontSize: 10, fontFamily: "Helvetica", marginTop: 2 },
    contact: { fontSize: 9, marginTop: 6 },
    sectionTitle: {
      fontSize: 10,
      fontFamily: "Helvetica-Bold",
      uppercase: false,
      borderBottom: false,
      marginBottom: 6,
      letterSpacing: 0,
    },
    sectionGap: 14,
    itemTitle: { fontSize: 10.5, fontFamily: "Helvetica-Bold" },
    itemDate: { fontSize: 9, fontFamily: "Helvetica" },
    itemSubtitle: { fontSize: 9, fontFamily: "Helvetica" },
    body: { fontSize: 9.8, lineHeight: 1.45, fontFamily: "Helvetica" },
    entryGap: 9,
  },
  compact: {
    page: { paddingHorizontal: 40, paddingVertical: 28, fontFamily: "Helvetica" },
    header: {
      align: "center",
      textAlign: "center",
      borderBottom: true,
      borderWidth: 1,
      marginBottom: 8,
      paddingBottom: 6,
    },
    name: { fontSize: 15, fontFamily: "Helvetica-Bold", letterSpacing: 0.3 },
    jobTitle: { fontSize: 9, fontFamily: "Helvetica", marginTop: 1 },
    contact: { fontSize: 8, marginTop: 3 },
    sectionTitle: {
      fontSize: 8.5,
      fontFamily: "Helvetica-Bold",
      uppercase: true,
      borderBottom: false,
      marginBottom: 3,
      letterSpacing: 0.8,
    },
    sectionGap: 7,
    itemTitle: { fontSize: 9.5, fontFamily: "Helvetica-Bold" },
    itemDate: { fontSize: 8, fontFamily: "Helvetica" },
    itemSubtitle: { fontSize: 8, fontFamily: "Helvetica" },
    body: { fontSize: 8.7, lineHeight: 1.3, fontFamily: "Helvetica" },
    entryGap: 5,
  },
  executive: {
    page: { paddingHorizontal: 48, paddingVertical: 40, fontFamily: "Times-Roman" },
    header: {
      align: "flex-start",
      textAlign: "left",
      borderBottom: true,
      borderWidth: 2.5,
      marginBottom: 12,
      paddingBottom: 9,
    },
    name: { fontSize: 21, fontFamily: "Times-Bold", letterSpacing: 0 },
    jobTitle: { fontSize: 10, fontFamily: "Times-Bold", marginTop: 2 },
    contact: { fontSize: 9, marginTop: 6 },
    sectionTitle: {
      fontSize: 10.5,
      fontFamily: "Times-Bold",
      uppercase: true,
      borderBottom: true,
      marginBottom: 6,
      letterSpacing: 0.8,
    },
    sectionGap: 12,
    itemTitle: { fontSize: 11, fontFamily: "Times-Bold" },
    itemDate: { fontSize: 9.5, fontFamily: "Times-Roman" },
    itemSubtitle: { fontSize: 9.5, fontFamily: "Times-Italic" },
    body: { fontSize: 10, lineHeight: 1.42, fontFamily: "Times-Roman" },
    entryGap: 8,
    accent: "#1e3a5f",
  },
  graduate: {
    page: { paddingHorizontal: 46, paddingVertical: 38, fontFamily: "Helvetica" },
    header: {
      align: "flex-start",
      textAlign: "left",
      borderBottom: false,
      borderWidth: 0,
      marginBottom: 12,
      paddingBottom: 0,
    },
    name: { fontSize: 20, fontFamily: "Helvetica-Bold", letterSpacing: 0 },
    jobTitle: { fontSize: 10.5, fontFamily: "Helvetica", marginTop: 2 },
    contact: { fontSize: 9, marginTop: 6 },
    sectionTitle: {
      fontSize: 9.5,
      fontFamily: "Helvetica-Bold",
      uppercase: true,
      borderBottom: true,
      marginBottom: 5,
      letterSpacing: 1,
    },
    sectionGap: 12,
    itemTitle: { fontSize: 10.5, fontFamily: "Helvetica-Bold" },
    itemDate: { fontSize: 9, fontFamily: "Helvetica" },
    itemSubtitle: { fontSize: 9, fontFamily: "Helvetica" },
    body: { fontSize: 9.8, lineHeight: 1.4, fontFamily: "Helvetica" },
    entryGap: 8,
    accent: "#1d4ed8",
  },
  professional: {
    page: { paddingHorizontal: 48, paddingVertical: 40, fontFamily: "Helvetica" },
    header: { align: "center", textAlign: "center", borderBottom: true, borderWidth: 2, marginBottom: 12, paddingBottom: 10 },
    name: { fontSize: 20, fontFamily: "Times-Bold", letterSpacing: 0.2 },
    jobTitle: { fontSize: 8.5, fontFamily: "Helvetica-Bold", marginTop: 3, uppercase: true, letterSpacing: 1.6 },
    contact: { fontSize: 9, marginTop: 6 },
    sectionTitle: { fontSize: 11.5, fontFamily: "Times-Bold", uppercase: false, borderBottom: true, marginBottom: 5, letterSpacing: 0, borderColor: "#cbd5e1" },
    sectionGap: 12,
    itemTitle: { fontSize: 10.5, fontFamily: "Helvetica-Bold" },
    itemDate: { fontSize: 9, fontFamily: "Helvetica" },
    itemSubtitle: { fontSize: 9, fontFamily: "Helvetica" },
    body: { fontSize: 9.8, lineHeight: 1.4, fontFamily: "Helvetica" },
    entryGap: 8,
    accent: "#1f3a5f",
  },
  traditional: {
    page: { paddingHorizontal: 50, paddingVertical: 42, fontFamily: "Times-Roman" },
    header: { align: "center", textAlign: "center", borderBottom: false, borderWidth: 0, marginBottom: 12, paddingBottom: 0 },
    name: { fontSize: 20, fontFamily: "Times-Bold", letterSpacing: 0.4 },
    jobTitle: { fontSize: 10.5, fontFamily: "Times-Roman", marginTop: 2 },
    contact: { fontSize: 9, marginTop: 6 },
    sectionTitle: { fontSize: 10.5, fontFamily: "Times-Bold", uppercase: true, borderBottom: false, marginBottom: 6, letterSpacing: 0.5, background: "#e2e8f0", paddingHorizontal: 5, paddingVertical: 2 },
    sectionGap: 13,
    itemTitle: { fontSize: 11, fontFamily: "Times-Bold" },
    itemDate: { fontSize: 9.5, fontFamily: "Times-Roman" },
    itemSubtitle: { fontSize: 9.5, fontFamily: "Times-Italic" },
    body: { fontSize: 10, lineHeight: 1.42, fontFamily: "Times-Roman" },
    entryGap: 9,
  },
  chronological: {
    page: { paddingHorizontal: 48, paddingVertical: 40, fontFamily: "Helvetica" },
    header: { align: "flex-start", textAlign: "left", borderBottom: false, borderWidth: 0, marginBottom: 12, paddingBottom: 0 },
    name: { fontSize: 20, fontFamily: "Helvetica-Bold", letterSpacing: 0 },
    jobTitle: { fontSize: 10.5, fontFamily: "Helvetica-Bold", marginTop: 2, color: "#166534" },
    contact: { fontSize: 9, marginTop: 6 },
    sectionTitle: { fontSize: 9.5, fontFamily: "Helvetica-Bold", uppercase: true, borderBottom: true, marginBottom: 5, letterSpacing: 1, borderColor: "#86efac", color: "#166534" },
    sectionGap: 12,
    itemTitle: { fontSize: 10.5, fontFamily: "Helvetica-Bold" },
    itemDate: { fontSize: 8.5, fontFamily: "Helvetica-Bold", color: "#166534", background: "#dcfce7" },
    itemSubtitle: { fontSize: 9, fontFamily: "Helvetica" },
    body: { fontSize: 9.8, lineHeight: 1.4, fontFamily: "Helvetica" },
    entryGap: 8,
  },
  technical: {
    page: { paddingHorizontal: 44, paddingVertical: 34, fontFamily: "Helvetica" },
    header: { align: "flex-start", textAlign: "left", borderBottom: true, borderWidth: 1, marginBottom: 10, paddingBottom: 8, borderColor: "#cbd5e1" },
    name: { fontSize: 18, fontFamily: "Helvetica-Bold", letterSpacing: 0 },
    jobTitle: { fontSize: 9.5, fontFamily: "Courier", marginTop: 2, color: "#0f766e" },
    contact: { fontSize: 8.5, marginTop: 4 },
    sectionTitle: { fontSize: 9.5, fontFamily: "Courier-Bold", uppercase: true, borderBottom: false, marginBottom: 5, letterSpacing: 0.8, borderLeft: 2.5, paddingHorizontal: 5, color: "#0f766e" },
    sectionGap: 10,
    itemTitle: { fontSize: 10, fontFamily: "Helvetica-Bold" },
    itemDate: { fontSize: 8.5, fontFamily: "Courier" },
    itemSubtitle: { fontSize: 8.5, fontFamily: "Helvetica" },
    body: { fontSize: 9.4, lineHeight: 1.4, fontFamily: "Helvetica" },
    entryGap: 7,
    accent: "#0f766e",
  },
  centered: {
    page: { paddingHorizontal: 48, paddingVertical: 40, fontFamily: "Helvetica" },
    header: { align: "center", textAlign: "center", borderBottom: false, borderWidth: 0, marginBottom: 12, paddingBottom: 0 },
    name: { fontSize: 19, fontFamily: "Helvetica-Bold", letterSpacing: 1.2 },
    jobTitle: { fontSize: 8.5, fontFamily: "Helvetica", marginTop: 3, uppercase: true, letterSpacing: 1.8 },
    contact: { fontSize: 9, marginTop: 7 },
    sectionTitle: { fontSize: 8.8, fontFamily: "Helvetica-Bold", uppercase: true, borderBottom: true, borderTop: true, marginBottom: 6, letterSpacing: 2.4, align: "center", paddingVertical: 2, borderColor: "#cbd5e1" },
    sectionGap: 12,
    itemTitle: { fontSize: 10.5, fontFamily: "Helvetica-Bold" },
    itemDate: { fontSize: 9, fontFamily: "Helvetica" },
    itemSubtitle: { fontSize: 9, fontFamily: "Helvetica" },
    body: { fontSize: 9.8, lineHeight: 1.4, fontFamily: "Helvetica" },
    entryGap: 8,
  },
  banner: {
    page: { paddingHorizontal: 48, paddingVertical: 40, fontFamily: "Helvetica" },
    header: { align: "flex-start", textAlign: "left", borderBottom: false, borderWidth: 0, marginBottom: 14, paddingBottom: 18, background: "#1e293b", bleed: true, paddingTop: 26, textColor: "#ffffff", subtleColor: "#cbd5e1" },
    name: { fontSize: 21, fontFamily: "Helvetica-Bold", letterSpacing: 0 },
    jobTitle: { fontSize: 10.5, fontFamily: "Helvetica", marginTop: 2 },
    contact: { fontSize: 9, marginTop: 6 },
    sectionTitle: { fontSize: 9.5, fontFamily: "Helvetica-Bold", uppercase: true, borderBottom: true, borderWidth: 1.5, marginBottom: 5, letterSpacing: 1 },
    sectionGap: 12,
    itemTitle: { fontSize: 10.5, fontFamily: "Helvetica-Bold" },
    itemDate: { fontSize: 9, fontFamily: "Helvetica" },
    itemSubtitle: { fontSize: 9, fontFamily: "Helvetica" },
    body: { fontSize: 9.8, lineHeight: 1.4, fontFamily: "Helvetica" },
    entryGap: 8,
    accent: "#1e293b",
  },
  monochrome: {
    page: { paddingHorizontal: 48, paddingVertical: 40, fontFamily: "Helvetica" },
    header: { align: "flex-start", textAlign: "left", borderBottom: true, borderWidth: 3.5, marginBottom: 12, paddingBottom: 9 },
    name: { fontSize: 23, fontFamily: "Helvetica-Bold", letterSpacing: -0.3, uppercase: true },
    jobTitle: { fontSize: 10.5, fontFamily: "Helvetica-Bold", marginTop: 4, color: "#000000" },
    contact: { fontSize: 9, marginTop: 5 },
    sectionTitle: { fontSize: 10.5, fontFamily: "Helvetica-Bold", uppercase: true, borderBottom: true, borderWidth: 1.5, marginBottom: 5, letterSpacing: 0.5 },
    sectionGap: 12,
    itemTitle: { fontSize: 10.5, fontFamily: "Helvetica-Bold" },
    itemDate: { fontSize: 9, fontFamily: "Helvetica-Bold", color: "#000000" },
    itemSubtitle: { fontSize: 9, fontFamily: "Helvetica" },
    body: { fontSize: 9.8, lineHeight: 1.4, fontFamily: "Helvetica" },
    entryGap: 8,
    accent: "#000000",
  },
  universal: {
    page: { paddingHorizontal: 50, paddingVertical: 42, fontFamily: "Helvetica" },
    header: { align: "flex-start", textAlign: "left", borderBottom: false, borderWidth: 0, marginBottom: 15, paddingBottom: 0 },
    name: { fontSize: 19, fontFamily: "Helvetica-Bold", letterSpacing: 0 },
    jobTitle: { fontSize: 10.5, fontFamily: "Helvetica", marginTop: 2 },
    contact: { fontSize: 9, marginTop: 6 },
    sectionTitle: { fontSize: 8.5, fontFamily: "Helvetica-Bold", uppercase: true, borderBottom: false, borderTop: true, marginBottom: 6, letterSpacing: 1.8, paddingVertical: 4, borderColor: "#cbd5e1", color: "#64748b" },
    sectionGap: 14,
    itemTitle: { fontSize: 10.5, fontFamily: "Helvetica-Bold" },
    itemDate: { fontSize: 9, fontFamily: "Helvetica" },
    itemSubtitle: { fontSize: 9, fontFamily: "Helvetica" },
    body: { fontSize: 9.8, lineHeight: 1.42, fontFamily: "Helvetica" },
    entryGap: 9,
  },
  simple: {
    page: { paddingHorizontal: 40, paddingVertical: 30, fontFamily: "Helvetica" },
    header: { align: "flex-start", textAlign: "left", borderBottom: true, borderWidth: 1, marginBottom: 9, paddingBottom: 6, borderColor: "#cbd5e1" },
    name: { fontSize: 16, fontFamily: "Helvetica-Bold", letterSpacing: 0 },
    jobTitle: { fontSize: 9, fontFamily: "Helvetica", marginTop: 1 },
    contact: { fontSize: 8, marginTop: 3 },
    sectionTitle: { fontSize: 9, fontFamily: "Helvetica-Bold", uppercase: false, borderBottom: false, marginBottom: 3, letterSpacing: 0 },
    sectionGap: 8,
    itemTitle: { fontSize: 9.5, fontFamily: "Helvetica-Bold" },
    itemDate: { fontSize: 8, fontFamily: "Helvetica" },
    itemSubtitle: { fontSize: 8, fontFamily: "Helvetica" },
    body: { fontSize: 8.9, lineHeight: 1.3, fontFamily: "Helvetica" },
    entryGap: 5,
  },
  clean: {
    page: { paddingHorizontal: 56, paddingVertical: 48, fontFamily: "Times-Roman" },
    header: { align: "flex-start", textAlign: "left", borderBottom: false, borderWidth: 0, marginBottom: 18, paddingBottom: 0 },
    name: { fontSize: 20, fontFamily: "Times-Roman", letterSpacing: 0.8 },
    jobTitle: { fontSize: 10.5, fontFamily: "Times-Italic", marginTop: 3 },
    contact: { fontSize: 9, marginTop: 7 },
    sectionTitle: { fontSize: 9, fontFamily: "Times-Roman", uppercase: true, borderBottom: false, marginBottom: 7, letterSpacing: 2.8, color: "#475569" },
    sectionGap: 17,
    itemTitle: { fontSize: 11, fontFamily: "Times-Bold" },
    itemDate: { fontSize: 9.5, fontFamily: "Times-Italic" },
    itemSubtitle: { fontSize: 9.5, fontFamily: "Times-Italic" },
    body: { fontSize: 10, lineHeight: 1.45, fontFamily: "Times-Roman" },
    entryGap: 10,
  },
  spacious: {
    page: { paddingHorizontal: 56, paddingVertical: 52, fontFamily: "Helvetica" },
    header: { align: "flex-start", textAlign: "left", borderBottom: true, borderWidth: 1, marginBottom: 18, paddingBottom: 12, borderColor: "#cbd5e1" },
    name: { fontSize: 23, fontFamily: "Helvetica-Bold", letterSpacing: -0.2 },
    jobTitle: { fontSize: 12, fontFamily: "Helvetica", marginTop: 3 },
    contact: { fontSize: 9.8, marginTop: 7 },
    sectionTitle: { fontSize: 10, fontFamily: "Helvetica-Bold", uppercase: true, borderBottom: false, marginBottom: 8, letterSpacing: 1 },
    sectionGap: 19,
    itemTitle: { fontSize: 11.2, fontFamily: "Helvetica-Bold" },
    itemDate: { fontSize: 9.5, fontFamily: "Helvetica" },
    itemSubtitle: { fontSize: 9.5, fontFamily: "Helvetica" },
    body: { fontSize: 10.6, lineHeight: 1.5, fontFamily: "Helvetica" },
    entryGap: 11,
  },
};
