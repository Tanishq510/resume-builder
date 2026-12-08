// Shared by the tailor API route and the editor UI. No secrets, no server
// imports: safe in client components.
import type { ResumeData } from "@/types/resume";
import { FAIR_USE } from "@/lib/billing/plans";

export const JD_MIN_CHARS = 200;
export const JD_MAX_CHARS = 15_000;

/** Per-plan tailoring caps, passed to ai_begin(). A plan missing here gets no access. */
export const TAILOR_LIMITS = {
  weekly: { limit: FAIR_USE.weekly.tailoredResumesPerWeek, days: 7 },
  monthly: { limit: FAIR_USE.monthly.tailoredResumesPerMonth, days: 30 },
  quarterly: { limit: FAIR_USE.quarterly.tailoredResumesPerMonth, days: 30 },
} as const;

export type TailorChange =
  | {
      id: string;
      kind: "summary";
      before: string;
      after: string;
      reason: string;
    }
  | {
      id: string;
      kind: "bullet";
      section: "experience" | "projects";
      entryId: string;
      /** e.g. "Senior Engineer · Acme" — for display only. */
      entryLabel: string;
      index: number;
      before: string;
      after: string;
      reason: string;
    }
  | {
      id: string;
      kind: "skills_order";
      groupId: string;
      groupName: string;
      before: string[];
      after: string[];
      reason: string;
    };

export type TailorResult = {
  job: { title: string; company: string };
  changes: TailorChange[];
  /** Job keywords the resume doesn't mention. Advice only, never applied. */
  missingKeywords: string[];
  /** Suggestions thrown out because they changed facts. */
  droppedCount: number;
};

export type TailorResponse =
  | { ok: true; result: TailorResult; cached: boolean; remaining: number | null }
  | {
      ok: false;
      error:
        | "sign_in_required"
        | "upgrade_required"
        | "limit_reached"
        | "rate_limited"
        | "invalid_request"
        | "job_description_too_short"
        | "job_description_too_long"
        | "ai_failed"
        | "server_misconfigured"
        | "not_found";
      limit?: number;
      days?: number;
    };

/**
 * Applies the accepted changes to a copy of the resume. A change is skipped
 * if the text it replaces is no longer there (the user edited it after
 * tailoring), so accepting never overwrites newer work.
 * Returns the new resume and how many changes were applied.
 */
export function applyTailorChanges(
  resume: ResumeData,
  changes: TailorChange[]
): { resume: ResumeData; applied: number } {
  const next: ResumeData = structuredClone(resume);
  let applied = 0;

  for (const change of changes) {
    if (change.kind === "summary") {
      if (next.personalInfo.summary.trim() !== change.before.trim()) continue;
      next.personalInfo.summary = change.after;
      applied++;
    } else if (change.kind === "bullet") {
      const list = change.section === "experience" ? next.experience : next.projects;
      const entry = list.find((e) => e.id === change.entryId);
      if (!entry || entry.bullets[change.index]?.trim() !== change.before.trim()) continue;
      entry.bullets[change.index] = change.after;
      applied++;
    } else {
      const group = next.skills.find((g) => g.id === change.groupId);
      if (!group || !sameItems(group.skills, change.before) || !sameItems(change.before, change.after)) {
        continue;
      }
      group.skills = [...change.after];
      applied++;
    }
  }
  return { resume: next, applied };
}

function sameItems(a: string[], b: string[]) {
  if (a.length !== b.length) return false;
  const x = [...a].sort();
  const y = [...b].sort();
  return x.every((v, i) => v === y[i]);
}
