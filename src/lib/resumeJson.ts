import type { ResumeData } from "@/types/resume";
import { templateOptions, defaultTemplateId, type TemplateId } from "@/lib/templates";
import { defaultSectionOrder, type SectionId } from "@/lib/sections";
import { HEADING_KEYS, type HeadingKey } from "@/lib/sectionHeadings";

// A portable, versioned snapshot of everything needed to restore a resume
// exactly: content, layout, section order and heading wording. The same
// file can be re-imported via More → Upload resume.
export const RESUME_JSON_FORMAT = "free-resume-builder";
export const RESUME_JSON_VERSION = 1;

export interface ResumeJsonFile {
  format: typeof RESUME_JSON_FORMAT;
  version: number;
  exportedAt: string;
  templateId: TemplateId;
  sectionOrder: SectionId[];
  headingOverrides: Partial<Record<HeadingKey, string>>;
  resume: ResumeData;
}

export function resumeToJson(fields: {
  resume: ResumeData;
  templateId: TemplateId;
  sectionOrder: SectionId[];
  headingOverrides: Partial<Record<HeadingKey, string>>;
}): string {
  const file: ResumeJsonFile = {
    format: RESUME_JSON_FORMAT,
    version: RESUME_JSON_VERSION,
    exportedAt: new Date().toISOString(),
    ...fields,
  };
  return JSON.stringify(file, null, 2);
}

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === "string" ? v : "");
const arr = (v: unknown) => (Array.isArray(v) ? v : []);
const strArr = (v: unknown) => arr(v).filter((x): x is string => typeof x === "string");
const id = (v: unknown, fallback: string) => (typeof v === "string" && v ? v : fallback);

// Parses and sanitises an uploaded JSON file. Unknown fields are dropped and
// every value is coerced to the expected type, so a hand-edited or older
// file can't put the store into a broken state.
export function parseResumeJson(text: string): Omit<ResumeJsonFile, "exportedAt"> {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error("That file isn't valid JSON.");
  }
  if (!isObject(raw) || raw.format !== RESUME_JSON_FORMAT || !isObject(raw.resume)) {
    throw new Error(
      "This JSON wasn't exported from this resume builder (Download → JSON)."
    );
  }
  const r = raw.resume;
  const p = isObject(r.personalInfo) ? r.personalInfo : {};
  const photo = str(p.photo);

  const resume: ResumeData = {
    personalInfo: {
      fullName: str(p.fullName),
      jobTitle: str(p.jobTitle),
      email: str(p.email),
      phone: str(p.phone),
      location: str(p.location),
      linkedin: str(p.linkedin),
      website: str(p.website),
      summary: str(p.summary),
      // Only accept images we could have produced ourselves.
      photo: /^data:image\/(jpeg|png|webp);base64,/.test(photo) ? photo : undefined,
      showPhoto: p.showPhoto === false ? false : p.showPhoto === true ? true : undefined,
    },
    experience: arr(r.experience).filter(isObject).map((e, i) => ({
      id: id(e.id, `exp-${i}`),
      company: str(e.company),
      role: str(e.role),
      location: str(e.location),
      startDate: str(e.startDate),
      endDate: str(e.endDate),
      current: e.current === true,
      bullets: strArr(e.bullets),
    })),
    education: arr(r.education).filter(isObject).map((e, i) => ({
      id: id(e.id, `edu-${i}`),
      school: str(e.school),
      degree: str(e.degree),
      field: str(e.field),
      location: str(e.location),
      startDate: str(e.startDate),
      endDate: str(e.endDate),
      details: str(e.details),
    })),
    skills: arr(r.skills).filter(isObject).map((g, i) => ({
      id: id(g.id, `skill-${i}`),
      name: str(g.name),
      skills: strArr(g.skills),
    })),
    projects: arr(r.projects).filter(isObject).map((p, i) => ({
      id: id(p.id, `proj-${i}`),
      name: str(p.name),
      link: str(p.link),
      bullets: strArr(p.bullets),
    })),
    certificates: arr(r.certificates).filter(isObject).map((c, i) => ({
      id: id(c.id, `cert-${i}`),
      name: str(c.name),
      issuer: str(c.issuer),
      date: str(c.date),
      link: str(c.link),
    })),
    achievements: strArr(r.achievements),
  };
  if (resume.skills.length === 0) resume.skills = [{ id: "skill-0", name: "", skills: [] }];

  const validTemplates = new Set<string>(templateOptions.map((t) => t.id));
  const templateId =
    typeof raw.templateId === "string" && validTemplates.has(raw.templateId)
      ? (raw.templateId as TemplateId)
      : defaultTemplateId;

  // Keep the saved order but guarantee every section appears exactly once.
  const saved = strArr(raw.sectionOrder).filter((s): s is SectionId =>
    (defaultSectionOrder as string[]).includes(s)
  );
  const sectionOrder = [
    ...new Set([...saved, ...defaultSectionOrder]),
  ] as SectionId[];

  const headingOverrides: Partial<Record<HeadingKey, string>> = {};
  if (isObject(raw.headingOverrides)) {
    for (const key of HEADING_KEYS) {
      const v = raw.headingOverrides[key];
      if (typeof v === "string" && v.trim()) headingOverrides[key] = v;
    }
  }

  return {
    format: RESUME_JSON_FORMAT,
    version: typeof raw.version === "number" ? raw.version : RESUME_JSON_VERSION,
    templateId,
    sectionOrder,
    headingOverrides,
    resume,
  };
}
