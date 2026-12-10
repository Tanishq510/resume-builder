"use client";

import { useResumeStore } from "@/store/resumeStore";
import { SectionCard } from "@/components/ui/SectionCard";
import { Field, TextArea, TextInput } from "@/components/ui/inputs";
import { EditableHeading } from "@/components/EditableHeading";
import { useSectionHeading } from "@/hooks/useSectionHeading";
import { PhotoUploader } from "@/components/editor/PhotoUploader";

export function PersonalInfoForm() {
  const personalInfo = useResumeStore((s) => s.resume.personalInfo);
  const updatePersonalInfo = useResumeStore((s) => s.updatePersonalInfo);
  const summaryHeading = useSectionHeading("summary");

  return (
    <SectionCard
      title="Personal details"
      sectionKey="personal"
      description="Plain text only: ATS software skips headers, images and tables."
      tourId="personal-info"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Full name">
          <TextInput
            data-field="personal.fullName"
            value={personalInfo.fullName}
            onChange={(e) => updatePersonalInfo({ fullName: e.target.value })}
            placeholder="Jordan Lee"
          />
        </Field>
        <Field label="Job title">
          <TextInput
            data-field="personal.jobTitle"
            value={personalInfo.jobTitle}
            onChange={(e) => updatePersonalInfo({ jobTitle: e.target.value })}
            placeholder="Software Engineer"
          />
        </Field>
        <Field label="Email">
          <TextInput
            type="email"
            data-field="personal.email"
            value={personalInfo.email}
            onChange={(e) => updatePersonalInfo({ email: e.target.value })}
            placeholder="jordan.xxx@example.com"
          />
        </Field>
        <Field label="Phone">
          <TextInput
            data-field="personal.phone"
            value={personalInfo.phone}
            onChange={(e) => updatePersonalInfo({ phone: e.target.value })}
            placeholder="+1 902 9xx xxxx"
          />
        </Field>
        <Field label="Location">
          <TextInput
            data-field="personal.location"
            value={personalInfo.location}
            onChange={(e) => updatePersonalInfo({ location: e.target.value })}
            placeholder="Austin, TX"
          />
        </Field>
        <Field label="LinkedIn">
          <TextInput
            data-field="personal.linkedin"
            value={personalInfo.linkedin}
            onChange={(e) => updatePersonalInfo({ linkedin: e.target.value })}
            placeholder="linkedin.com/in/jordanxxxx"
          />
        </Field>
        <Field label="Website / Portfolio">
          <TextInput
            data-field="personal.website"
            value={personalInfo.website}
            onChange={(e) => updatePersonalInfo({ website: e.target.value })}
            placeholder="jordanxxxx.dev"
          />
        </Field>
      </div>
      <div className="mt-3">
        <span className="mb-1 block text-xs font-medium text-slate-600">
          Photo (optional)
        </span>
        <PhotoUploader />
      </div>
      <div className="mt-3">
        <div className="mb-1">
          <EditableHeading
            section="summary"
            value={summaryHeading}
            className="text-xs font-medium text-slate-600"
          />
        </div>
        <TextArea
          rows={3}
          data-field="personal.summary"
          value={personalInfo.summary}
          onChange={(e) => updatePersonalInfo({ summary: e.target.value })}
          placeholder="2-3 sentences summarizing your experience, key skills, and what you bring to the role."
        />
      </div>
    </SectionCard>
  );
}
