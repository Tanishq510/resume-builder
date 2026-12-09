// Shared by the roast API route and the editor UI. No secrets, no server
// imports: safe in client components.
import { FAIR_USE } from "@/lib/billing/plans";
import type { ResumeData } from "@/types/resume";

export type RoastTone = "soft" | "hard" | "brutal" | "hellfire";

export const ROAST_TONES: readonly RoastTone[] = ["soft", "hard", "brutal", "hellfire"];

export function isRoastTone(value: unknown): value is RoastTone {
  return typeof value === "string" && (ROAST_TONES as readonly string[]).includes(value);
}

export const TONE_INFO: Record<
  RoastTone,
  {
    name: string;
    /** 1–4, drawn as flames. */
    heat: number;
    blurb: string;
    /** A made-up line in this tone, so people know what they're picking. */
    sample: string;
    strongLanguage: boolean;
  }
> = {
  soft: {
    name: "Soft",
    heat: 1,
    blurb: "A kind mentor with a sense of humour.",
    sample: "“Results-driven” is doing a lot of heavy lifting here. Show us one result?",
    strongLanguage: false,
  },
  hard: {
    name: "Hard",
    heat: 2,
    blurb: "A tired recruiter who has read 300 resumes today.",
    sample: "Four bullets, zero numbers. I still don't know what you actually did.",
    strongLanguage: false,
  },
  brutal: {
    name: "Brutal",
    heat: 3,
    blurb: "Stand-up comedy roast. Savage, but clean.",
    sample: "Your summary reads like it was assembled from LinkedIn fortune cookies.",
    strongLanguage: false,
  },
  hellfire: {
    name: "Hell Fire",
    heat: 4,
    blurb: "No mercy, no filter. Expect swearing.",
    sample: "“Team player” and “synergy” in one line? What the hell is this, a 2009 job fair?",
    strongLanguage: true,
  },
};

/** Below this much written content there's nothing worth roasting. */
export const ROAST_MIN_CONTENT_CHARS = 120;

/** Words the person actually wrote (summary, bullets, skills…), not names or dates. */
export function writtenContentLength(resume: ResumeData): number {
  return [
    resume.personalInfo.summary,
    ...resume.experience.flatMap((e) => e.bullets),
    ...resume.projects.flatMap((p) => p.bullets),
    ...resume.skills.flatMap((g) => g.skills),
    ...resume.achievements,
  ]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim().length;
}

/** Per-plan roast caps, passed to ai_begin(). A plan missing here gets no access. */
export const ROAST_LIMITS = {
  weekly: { limit: FAIR_USE.weekly.roastsPerWeek, days: 7 },
  monthly: { limit: FAIR_USE.monthly.roastsPerMonth, days: 30 },
  quarterly: { limit: FAIR_USE.quarterly.roastsPerMonth, days: 30 },
} as const;

export const ROAST_SECTIONS = [
  "overall",
  "summary",
  "experience",
  "projects",
  "skills",
  "education",
  "certificates",
  "achievements",
] as const;
export type RoastSection = (typeof ROAST_SECTIONS)[number];

export type RoastBurn = {
  section: RoastSection;
  /** Exact words from the resume being roasted, or "" for general points. */
  quote: string;
  burn: string;
  /** The useful part: what to change. */
  fix: string;
};

export type RoastResult = {
  tone: RoastTone;
  headline: string;
  verdict: string;
  burns: RoastBurn[];
  savingGraces: string[];
  closing: string;
};

export type RoastResponse =
  | { ok: true; result: RoastResult; cached: boolean; remaining: number | null }
  | {
      ok: false;
      error:
        | "sign_in_required"
        | "upgrade_required"
        | "limit_reached"
        | "rate_limited"
        | "invalid_request"
        | "resume_too_short"
        | "ai_failed"
        | "server_misconfigured"
        | "not_found";
      limit?: number;
      days?: number;
    };

/** Plain-text version for "Copy roast". */
export function roastAsText(r: RoastResult): string {
  const lines = [`${TONE_INFO[r.tone].name} roast: ${r.headline}`, "", r.verdict, ""];
  for (const b of r.burns) {
    lines.push(`• ${b.quote ? `“${b.quote}” — ` : ""}${b.burn}`, `  Fix: ${b.fix}`);
  }
  if (r.savingGraces.length) {
    lines.push("", "Saving graces:", ...r.savingGraces.map((g) => `• ${g}`));
  }
  lines.push("", r.closing, "", "Roasted at createfreeresume.com");
  return lines.join("\n");
}
