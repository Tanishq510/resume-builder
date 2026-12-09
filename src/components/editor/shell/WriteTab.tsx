"use client";

import { useResumeStore, type SectionId } from "@/store/resumeStore";
import { PersonalInfoForm } from "@/components/editor/PersonalInfoForm";
import { ExperienceForm } from "@/components/editor/ExperienceForm";
import { EducationForm } from "@/components/editor/EducationForm";
import { SkillsForm } from "@/components/editor/SkillsForm";
import { ProjectsForm } from "@/components/editor/ProjectsForm";
import { CertificatesForm } from "@/components/editor/CertificatesForm";
import { AchievementsForm } from "@/components/editor/AchievementsForm";
import { NextStep } from "@/components/editor/shell/NextStep";
import { ClearResumeButton } from "@/components/editor/shell/ClearResumeButton";

const SECTION_COMPONENTS: Record<SectionId, React.ComponentType> = {
  experience: ExperienceForm,
  education: EducationForm,
  skills: SkillsForm,
  projects: ProjectsForm,
  certificates: CertificatesForm,
  achievements: AchievementsForm,
};

/** Write: every section as one list, one open at a time, in resume order. */
export function WriteTab() {
  const sectionOrder = useResumeStore((s) => s.sectionOrder);
  return (
    <div className="space-y-3">
      <NextStep />
      <div
        data-tour="sections"
        className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-rule bg-white"
      >
        <PersonalInfoForm />
        {sectionOrder.map((id) => {
          const Section = SECTION_COMPONENTS[id];
          return <Section key={id} />;
        })}
      </div>
      <p className="px-1 text-xs text-graphite">
        Change the order and the template in Design.
      </p>
      <ClearResumeButton />
    </div>
  );
}
