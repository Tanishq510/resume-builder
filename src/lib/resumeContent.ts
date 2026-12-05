import type { ResumeData } from "@/types/resume";

// True when the resume holds anything the user typed (or imported) that
// would be lost if it were overwritten.
export function isResumeNonEmpty(resume: ResumeData): boolean {
  return (
    resume.personalInfo.fullName.trim() !== "" ||
    resume.personalInfo.summary.trim() !== "" ||
    resume.experience.length > 0 ||
    resume.education.length > 0 ||
    resume.projects.length > 0 ||
    resume.certificates.length > 0 ||
    resume.achievements.length > 0 ||
    resume.skills.some((group) => group.name.trim() !== "" || group.skills.length > 0)
  );
}
