import type { ResumeScore, ScoreCheck } from "@/lib/resumeScore";

// Turns score checks into actions: what to do (imperative, short) and which
// Write section to open for it.

const SECTION_FOR: Record<string, string | null> = {
  contact: "personal",
  "email-valid": "personal",
  linkedin: "personal",
  summary: "personal",
  experience: "experience",
  dates: "experience",
  quantified: "experience",
  "action-verbs": "experience",
  "bullet-length": "experience",
  "bullets-per-role": "experience",
  education: "education",
  skills: "skills",
  extras: "projects",
  length: null,
};

function actionFor(check: ScoreCheck, isFresher: boolean): string {
  switch (check.id) {
    case "contact":
      return "Add your email, phone and location";
    case "email-valid":
      return "Fix your email address";
    case "linkedin":
      return "Add a LinkedIn or portfolio link";
    case "summary":
      return isFresher ? "Write a 25 to 80 word objective" : "Write a 25 to 80 word summary";
    case "experience":
      return isFresher ? "Add an internship or project" : "Add your work experience";
    case "dates":
      return "Add dates to every role";
    case "quantified":
      return "Add numbers to more bullets";
    case "action-verbs":
      return "Start bullets with action verbs";
    case "bullet-length":
      return "Keep bullets to 8 to 35 words";
    case "bullets-per-role":
      return "Give every role 2 or more bullets";
    case "education":
      return "Add your education";
    case "skills":
      return "List at least 8 skills";
    case "extras":
      return "Add projects, certificates or achievements";
    case "length":
      return isFresher ? "Keep it to 200 to 600 words" : "Aim for 350 to 1,000 words";
    default:
      return check.label;
  }
}

export interface ScoreFix {
  id: string;
  action: string;
  tip: string;
  gain: number;
  /** Write section to open, or null when it isn't about one section. */
  section: string | null;
}

/** Unmet checks as actions, biggest gain first. */
export function scoreFixes(score: ResumeScore): ScoreFix[] {
  return score.checks
    .filter((c) => c.points < c.maxPoints)
    .map((c) => ({
      id: c.id,
      action: actionFor(c, score.isFresher),
      tip: c.tip,
      gain: c.maxPoints - c.points,
      section: SECTION_FOR[c.id] ?? null,
    }))
    .sort((a, b) => b.gain - a.gain);
}
