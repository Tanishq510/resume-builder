import type { ResumeData } from "@/types/resume";

// One line describing what's in a Write section, shown while it's collapsed
// ("IT Analyst at TCS and 1 more"). null means the section is empty.

function list(items: string[], max: number): string | null {
  const clean = items.map((s) => s.trim()).filter(Boolean);
  if (clean.length === 0) return null;
  const shown = clean.slice(0, max).join(", ");
  return clean.length > max ? `${shown} and ${clean.length - max} more` : shown;
}

function andMore(first: string, total: number): string {
  return total > 1 ? `${first} and ${total - 1} more` : first;
}

export function sectionSummary(resume: ResumeData, key: string): string | null {
  switch (key) {
    case "personal": {
      const p = resume.personalInfo;
      return [p.fullName, p.jobTitle].map((s) => s.trim()).filter(Boolean).join(", ") || null;
    }
    case "experience": {
      const rows = resume.experience.filter((e) => e.role.trim() || e.company.trim());
      if (rows.length === 0) return null;
      const e = rows[0];
      const first = e.role.trim() && e.company.trim() ? `${e.role.trim()} at ${e.company.trim()}` : e.role.trim() || e.company.trim();
      return andMore(first, rows.length);
    }
    case "education": {
      const rows = resume.education.filter((e) => e.degree.trim() || e.school.trim());
      if (rows.length === 0) return null;
      const e = rows[0];
      const first = [e.degree.trim(), e.school.trim()].filter(Boolean).join(", ");
      return andMore(first, rows.length);
    }
    case "skills":
      return list(resume.skills.flatMap((g) => g.skills), 4);
    case "projects":
      return list(resume.projects.map((p) => p.name), 2);
    case "certificates":
      return list(resume.certificates.map((c) => c.name), 2);
    case "achievements": {
      const n = resume.achievements.filter((a) => a.trim()).length;
      return n === 0 ? null : `${n} achievement${n === 1 ? "" : "s"}`;
    }
    default:
      return null;
  }
}
