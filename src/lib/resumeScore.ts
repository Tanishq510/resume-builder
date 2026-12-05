import type { ResumeData } from "@/types/resume";

// A transparent, rule-based resume score (0–100), modelled on the checks
// tools like Resume Worded, Enhancv and Jobscan run before any job-specific
// keyword matching: completeness, ATS-safe structure, and bullet quality.
// Every point is explained by a check the user can act on.

export type ScoreCategory = "Contact" | "Content" | "Impact" | "Structure";

export interface ScoreCheck {
  id: string;
  category: ScoreCategory;
  label: string;
  // Shown when the check isn't fully met.
  tip: string;
  points: number;
  maxPoints: number;
}

export interface ResumeScore {
  score: number;
  grade: "Excellent" | "Good" | "Fair" | "Needs work";
  checks: ScoreCheck[];
  isFresher: boolean;
}

// Strong opening verbs recruiters and ATS guides recommend.
const ACTION_VERBS = new Set(
  `achieved accelerated added administered advised analysed analyzed architected
  automated boosted built captained championed coached collaborated completed
  conceived conducted consolidated coordinated created cut decreased defined
  delivered deployed designed developed directed doubled drove earned eliminated
  enabled engineered established exceeded executed expanded facilitated founded
  generated grew guided handled headed hired identified implemented improved
  increased initiated innovated installed integrated introduced launched led
  maintained managed mapped mentored migrated modernized negotiated optimized
  orchestrated organised organized oversaw owned partnered pioneered planned
  presented produced programmed proposed published raised ran rebuilt reduced
  redesigned refactored resolved restructured revamped saved scaled secured
  shipped simplified solved spearheaded standardized streamlined strengthened
  supervised supported trained transformed tripled won wrote analysed authored
  benchmarked closed compared cut drafted evaluated fabricated forecast hosted
  researched surveyed taught tested tracked volunteered`.split(/\s+/)
);

const QUANTIFIED = /(\d|%|₹|\$|€|£|\bINR\b)/i;

function words(text: string) {
  return text.trim().split(/\s+/).filter(Boolean);
}

function ratioCheck(
  base: Omit<ScoreCheck, "points">,
  ratio: number,
  target: number
): ScoreCheck {
  const points = Math.round(Math.min(1, ratio / target) * base.maxPoints);
  return { ...base, points };
}

export function scoreResume(resume: ResumeData): ResumeScore {
  const { personalInfo: p } = resume;
  const checks: ScoreCheck[] = [];

  const experience = resume.experience.filter((e) => e.role || e.company);
  const projects = resume.projects.filter((x) => x.name);
  // Internships and trainee roles don't make someone "experienced".
  const fullTimeRoles = experience.filter(
    (e) => !/\b(intern|internship|trainee|apprentice)\b/i.test(`${e.role} ${e.company}`)
  );
  const isFresher =
    fullTimeRoles.length <= 1 && (projects.length > 0 || resume.education.length > 0);

  // ── Contact ─────────────────────────────────────────────
  const contactFields = [p.fullName, p.email, p.phone, p.location];
  const filledContact = contactFields.filter((v) => v.trim()).length;
  checks.push({
    id: "contact",
    category: "Contact",
    label: "Name, email, phone and location",
    tip: "Add every core contact field so recruiters (and ATS) can reach you.",
    maxPoints: 8,
    points: filledContact * 2,
  });
  checks.push({
    id: "email-valid",
    category: "Contact",
    label: "Valid email address",
    tip: "Double-check your email — it doesn't look like a valid address.",
    maxPoints: 2,
    points: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim()) ? 2 : 0,
  });
  checks.push({
    id: "linkedin",
    category: "Contact",
    label: "LinkedIn or portfolio link",
    tip: "Add your LinkedIn URL or a portfolio/GitHub link.",
    maxPoints: 4,
    points: p.linkedin.trim() || p.website.trim() ? 4 : 0,
  });

  // ── Content ─────────────────────────────────────────────
  const summaryWords = words(p.summary).length;
  checks.push({
    id: "summary",
    category: "Content",
    label: isFresher ? "Career objective (25–80 words)" : "Professional summary (25–80 words)",
    tip:
      summaryWords === 0
        ? "Add a 2–3 sentence summary of who you are and what you're targeting."
        : summaryWords < 25
          ? "Your summary is very short — expand it to 2–3 sentences."
          : "Trim your summary to 2–3 sentences; recruiters skim it.",
    maxPoints: 10,
    points: summaryWords >= 25 && summaryWords <= 80 ? 10 : summaryWords > 0 ? 5 : 0,
  });

  const hasWorkOrProjects = experience.length > 0 || projects.length > 0;
  checks.push({
    id: "experience",
    category: "Content",
    label: isFresher ? "Internships or projects" : "Work experience",
    tip: isFresher
      ? "Add at least one internship or project — they count as experience for freshers."
      : "Add your work experience, most recent role first.",
    maxPoints: 12,
    points: hasWorkOrProjects ? (isFresher || experience.length >= 2 ? 12 : 9) : 0,
  });

  const datedEntries = experience.filter((e) => e.startDate && (e.endDate || e.current));
  checks.push({
    id: "dates",
    category: "Content",
    label: "Dates on every role",
    tip: "Add start and end dates (or “Present”) to every role — ATS use them to calculate experience.",
    maxPoints: 4,
    points: experience.length === 0 ? (isFresher ? 4 : 0) : Math.round((datedEntries.length / experience.length) * 4),
  });

  checks.push({
    id: "education",
    category: "Content",
    label: "Education",
    tip: "Add your highest qualification with institution and year.",
    maxPoints: 8,
    points: resume.education.some((e) => e.school || e.degree) ? 8 : 0,
  });

  const skillCount = resume.skills.reduce((n, g) => n + g.skills.length, 0);
  checks.push({
    id: "skills",
    category: "Content",
    label: "8+ relevant skills",
    tip:
      skillCount === 0
        ? "Add a skills section — it's where ATS look for keyword matches."
        : `You list ${skillCount} skill${skillCount === 1 ? "" : "s"}; aim for 8–20 that match the jobs you want.`,
    maxPoints: 8,
    points: skillCount >= 8 ? 8 : Math.round((skillCount / 8) * 8),
  });

  const extras = [
    resume.certificates.length > 0,
    resume.achievements.filter(Boolean).length > 0,
    projects.length > 0,
  ].filter(Boolean).length;
  checks.push({
    id: "extras",
    category: "Content",
    label: "Certifications, projects or achievements",
    tip: "Add certifications, projects or achievements to stand out.",
    maxPoints: 4,
    points: Math.min(4, extras * 2),
  });

  // ── Impact (bullet quality) ─────────────────────────────
  const bullets = [
    ...experience.flatMap((e) => e.bullets),
    ...projects.flatMap((x) => x.bullets),
  ]
    .map((b) => b.trim())
    .filter(Boolean);
  const n = bullets.length || 1;

  const quantified = bullets.filter((b) => QUANTIFIED.test(b)).length;
  checks.push(
    ratioCheck(
      {
        id: "quantified",
        category: "Impact",
        label: "Bullets with numbers or results",
        tip: `${quantified} of ${bullets.length} bullets include a number. Quantify impact (%, ₹/$, users, time saved) in at least half.`,
        maxPoints: 12,
      },
      bullets.length ? quantified / n : 0,
      0.5
    )
  );

  const verbStarts = bullets.filter((b) => {
    const first = words(b)[0]?.toLowerCase().replace(/[^a-z]/g, "");
    return !!first && ACTION_VERBS.has(first);
  }).length;
  checks.push(
    ratioCheck(
      {
        id: "action-verbs",
        category: "Impact",
        label: "Bullets start with action verbs",
        tip: "Start bullets with strong verbs like Led, Built, Reduced, Launched — not “Responsible for”.",
        maxPoints: 8,
      },
      bullets.length ? verbStarts / n : 0,
      0.7
    )
  );

  const goodLength = bullets.filter((b) => {
    const w = words(b).length;
    return w >= 8 && w <= 35;
  }).length;
  checks.push(
    ratioCheck(
      {
        id: "bullet-length",
        category: "Impact",
        label: "Concise bullets (8–35 words)",
        tip: "Keep each bullet to one or two lines — 8 to 35 words.",
        maxPoints: 6,
      },
      bullets.length ? goodLength / n : 0,
      0.8
    )
  );

  const thinRoles = experience.filter((e) => e.bullets.filter(Boolean).length < 2).length;
  checks.push({
    id: "bullets-per-role",
    category: "Impact",
    label: "2+ bullets per role",
    tip: "Give each role at least 2–3 bullets describing what you achieved.",
    maxPoints: 4,
    points:
      experience.length === 0
        ? isFresher && bullets.length > 0
          ? 4
          : 0
        : Math.round(((experience.length - thinRoles) / experience.length) * 4),
  });

  // ── Structure ───────────────────────────────────────────
  const allText = [
    p.summary,
    ...bullets,
    ...resume.achievements,
    ...resume.education.map((e) => `${e.degree} ${e.field} ${e.school} ${e.details}`),
    ...resume.skills.flatMap((g) => g.skills),
  ].join(" ");
  const wordCount = words(allText).length;
  const [minW, maxW] = isFresher ? [200, 600] : [350, 1000];
  checks.push({
    id: "length",
    category: "Structure",
    label: isFresher ? "Fits one page (200–600 words)" : "Right length (350–1,000 words)",
    tip:
      wordCount < minW
        ? `Your resume has about ${wordCount} words — add more detail to experience and projects.`
        : `Your resume has about ${wordCount} words — tighten it so the important points stand out.`,
    maxPoints: 6,
    points: wordCount >= minW && wordCount <= maxW ? 6 : wordCount >= minW * 0.6 ? 3 : 0,
  });

  const pronouns = bullets.filter((b) => /\b(I|me|my)\b/.test(b)).length;
  checks.push({
    id: "pronouns",
    category: "Structure",
    label: "No first-person pronouns in bullets",
    tip: "Drop “I”, “me” and “my” from bullets — start with the verb instead.",
    maxPoints: 4,
    points: bullets.length === 0 ? 0 : pronouns === 0 ? 4 : pronouns <= 1 ? 2 : 0,
  });

  const total = checks.reduce((s, c) => s + c.maxPoints, 0);
  const earned = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / total) * 100);
  const grade =
    score >= 85 ? "Excellent" : score >= 70 ? "Good" : score >= 50 ? "Fair" : "Needs work";

  return { score, grade, checks, isFresher };
}
