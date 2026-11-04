import { ResumeData } from "@/types/resume";

export interface HealthCheck {
  id: string;
  label: string;
  weight: number;
  passed: boolean;
  tip: string;
}

export type HealthTier = "needs-work" | "getting-there" | "good" | "excellent";

export interface ResumeHealth {
  score: number;
  tier: HealthTier;
  checks: HealthCheck[];
}

const WEAK_PHRASES = [
  "responsible for",
  "duties included",
  "helped with",
  "worked on",
  "in charge of",
  "tasked with",
];

function hasQuantifiedImpact(bullets: string[]) {
  return bullets.some((b) => /\d/.test(b));
}

function hasWeakPhrasing(bullets: string[]) {
  return bullets.some((b) =>
    WEAK_PHRASES.some((phrase) => b.toLowerCase().includes(phrase))
  );
}

/** Scores completeness and bullet quality, not resume "goodness" overall —
 * it can't judge truthfulness or role fit, only the mechanical signals ATS
 * parsers and skimming recruiters both respond to. */
export function computeResumeHealth(resume: ResumeData): ResumeHealth {
  const { personalInfo, experience, education, skills, projects, achievements } =
    resume;

  const allBullets = experience.flatMap((e) => e.bullets.filter(Boolean));
  const totalSkills = skills.reduce((sum, g) => sum + g.skills.length, 0);
  const avgBullets = experience.length
    ? experience.reduce(
        (sum, e) => sum + e.bullets.filter(Boolean).length,
        0
      ) / experience.length
    : 0;

  const checks: HealthCheck[] = [
    {
      id: "contact",
      label: "Name, email, and phone are filled in",
      weight: 15,
      passed: Boolean(
        personalInfo.fullName.trim() &&
          personalInfo.email.trim() &&
          personalInfo.phone.trim()
      ),
      tip: "Add your name, email, and phone number so recruiters can reach you.",
    },
    {
      id: "job-title",
      label: "Target job title is set",
      weight: 5,
      passed: Boolean(personalInfo.jobTitle.trim()),
      tip: "Add a job title under your name — it helps ATS and recruiters place you instantly.",
    },
    {
      id: "summary",
      label: "Summary is a real pitch, not a placeholder",
      weight: 10,
      passed: personalInfo.summary.trim().length >= 40,
      tip: "Write 2-3 sentences summarizing your experience and what you're looking for.",
    },
    {
      id: "experience",
      label: "At least one work experience entry",
      weight: 15,
      passed: experience.length > 0,
      tip: "Add your work history — this is the section recruiters read first.",
    },
    {
      id: "bullets",
      label: "Each role has at least 2 bullet points",
      weight: 10,
      passed: experience.length > 0 && avgBullets >= 2,
      tip: "Add at least 2-3 bullets per role describing what you did and the impact.",
    },
    {
      id: "impact",
      label: "Bullets include numbers or measurable impact",
      weight: 10,
      passed: hasQuantifiedImpact(allBullets),
      tip: "Quantify at least a few bullets — e.g. \"cut load time 40%\", \"led a team of 5\".",
    },
    {
      id: "phrasing",
      label: 'No weak phrasing like "responsible for"',
      weight: 5,
      passed: allBullets.length === 0 || !hasWeakPhrasing(allBullets),
      tip: 'Swap passive phrases ("responsible for", "helped with") for a strong verb ("Led", "Built", "Reduced").',
    },
    {
      id: "education",
      label: "Education is filled in",
      weight: 10,
      passed: education.length > 0,
      tip: "Add your most recent degree or certification.",
    },
    {
      id: "skills",
      label: "At least 3 skills listed",
      weight: 10,
      passed: totalSkills >= 3,
      tip: "List the specific tools and keywords from job postings you're targeting.",
    },
    {
      id: "links",
      label: "LinkedIn or a portfolio link is included",
      weight: 5,
      passed: Boolean(personalInfo.linkedin.trim() || personalInfo.website.trim()),
      tip: "Add a LinkedIn URL or portfolio link so recruiters can learn more.",
    },
    {
      id: "extras",
      label: "Projects or achievements add extra proof",
      weight: 5,
      passed: projects.length > 0 || achievements.filter(Boolean).length > 0,
      tip: "Add a project or achievement to stand out beyond your job history.",
    },
  ];

  const maxScore = checks.reduce((sum, c) => sum + c.weight, 0);
  const earned = checks.reduce((sum, c) => sum + (c.passed ? c.weight : 0), 0);
  const score = maxScore > 0 ? Math.round((earned / maxScore) * 100) : 0;

  const tier: HealthTier =
    score >= 90
      ? "excellent"
      : score >= 71
      ? "good"
      : score >= 41
      ? "getting-there"
      : "needs-work";

  return { score, tier, checks };
}

export const tierLabels: Record<HealthTier, string> = {
  excellent: "Excellent",
  good: "Good",
  "getting-there": "Getting there",
  "needs-work": "Needs work",
};
