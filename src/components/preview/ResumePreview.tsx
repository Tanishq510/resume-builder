import { Fragment } from "react";
import { ResumeData } from "@/types/resume";
import { TemplateId, defaultTemplateId } from "@/lib/templates";
import { SectionId, defaultSectionOrder } from "@/lib/sections";
import { previewVariants } from "@/components/preview/previewVariants";
import { EditableHeading } from "@/components/EditableHeading";
import { HeadingKey, resolveHeadings } from "@/lib/sectionHeadings";

function dateRange(start: string, end: string, current: boolean) {
  const endLabel = current ? "Present" : end;
  if (!start && !endLabel) return "";
  return [start, endLabel].filter(Boolean).join(" – ");
}

export function ResumePreview({
  resume,
  templateId = defaultTemplateId,
  sectionOrder = defaultSectionOrder,
  headingOverrides = {},
  readOnly = false,
  elementId = "resume-preview",
  placeholderPhoto = false,
}: {
  resume: ResumeData;
  templateId?: TemplateId;
  sectionOrder?: SectionId[];
  headingOverrides?: Partial<Record<HeadingKey, string>>;
  readOnly?: boolean;
  // The editor's preview carries id="resume-preview" for print styles;
  // galleries that render many previews pass null to avoid duplicate ids.
  elementId?: string | null;
  // Template thumbnails show a silhouette where the photo would go when
  // the user hasn't uploaded one yet.
  placeholderPhoto?: boolean;
}) {
  const headings = resolveHeadings(headingOverrides);
  const {
    personalInfo,
    experience,
    education,
    skills,
    projects,
    certificates,
    achievements,
  } = resume;
  const v = previewVariants[templateId] ?? previewVariants[defaultTemplateId];
  // Click-to-edit: in the editor's live preview every piece of text says
  // which form field it came from (see PreviewPane / useEditorUi.focusField).
  // Read-only previews (thumbnails, galleries) don't carry these.
  const edit = (field: string) => (readOnly ? {} : { "data-edit": field });
  const withIndex = (items: string[]) =>
    items.map((text, index) => ({ text, index })).filter((b) => b.text);
  const photoVisible = personalInfo.showPhoto !== false;
  const photoSrc = photoVisible ? personalInfo.photo : undefined;
  const showPhotoSlot = !!photoSrc || (photoVisible && placeholderPhoto);
  const contactParts = (["email", "phone", "location", "linkedin", "website"] as const)
    .map((field) => ({ field, text: personalInfo[field] }))
    .filter((part) => part.text);

  const sectionRenderers: Record<SectionId, () => React.ReactNode> = {
    experience: () =>
      experience.length > 0 && (
        <section className={v.sectionGapClass}>
          <EditableHeading
            section="experience"
            value={headings.experience}
            className={v.sectionTitleClass}
            readOnly={readOnly}
          />
          <div className="space-y-3">
            {experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className={v.itemTitleClass}>
                    <span {...edit(`experience.${exp.id}.role`)}>{exp.role || "Job Title"}</span>
                    {exp.company && (
                      <>
                        , <span {...edit(`experience.${exp.id}.company`)}>{exp.company}</span>
                      </>
                    )}
                  </span>
                  <span
                    {...edit(`experience.${exp.id}.startDate`)}
                    className={`whitespace-nowrap ${v.itemDateClass}`}
                  >
                    {dateRange(exp.startDate, exp.endDate, exp.current)}
                  </span>
                </div>
                {exp.location && (
                  <div {...edit(`experience.${exp.id}.location`)} className={v.itemSubtitleClass}>
                    {exp.location}
                  </div>
                )}
                {exp.bullets.filter(Boolean).length > 0 && (
                  <ul className="mt-1 list-disc space-y-0.5 pl-4">
                    {withIndex(exp.bullets).map(({ text, index }) => (
                      <li
                        key={index}
                        {...edit(`experience.${exp.id}.bullet.${index}`)}
                        className={v.bulletClass}
                      >
                        {text}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      ),
    education: () =>
      education.length > 0 && (
        <section className={v.sectionGapClass}>
          <EditableHeading
            section="education"
            value={headings.education}
            className={v.sectionTitleClass}
            readOnly={readOnly}
          />
          <div className="space-y-2">
            {education.map((edu) => (
              <div key={edu.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className={v.itemTitleClass}>
                    <span {...edit(`education.${edu.id}.degree`)}>
                      {[edu.degree, edu.field].filter(Boolean).join(", ") || "Degree"}
                    </span>
                    {edu.school && (
                      <>
                        {" — "}
                        <span {...edit(`education.${edu.id}.school`)}>{edu.school}</span>
                      </>
                    )}
                  </span>
                  <span
                    {...edit(`education.${edu.id}.startDate`)}
                    className={`whitespace-nowrap ${v.itemDateClass}`}
                  >
                    {dateRange(edu.startDate, edu.endDate, false)}
                  </span>
                </div>
                {(edu.location || edu.details) && (
                  <div className={v.itemSubtitleClass}>
                    {edu.location && (
                      <span {...edit(`education.${edu.id}.location`)}>{edu.location}</span>
                    )}
                    {edu.location && edu.details && " — "}
                    {edu.details && (
                      <span {...edit(`education.${edu.id}.details`)}>{edu.details}</span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ),
    skills: () => {
      const groups = skills.filter((g) => g.skills.length > 0);
      return (
        groups.length > 0 && (
          <section className={v.sectionGapClass}>
            <EditableHeading
              section="skills"
              value={headings.skills}
              className={v.sectionTitleClass}
              readOnly={readOnly}
            />
            <div className="space-y-1">
              {groups.map((group) => (
                <p key={group.id} className={v.paragraphClass}>
                  {group.name && (
                    <span {...edit(`skills.${group.id}.name`)} className="font-semibold">
                      {group.name}:{" "}
                    </span>
                  )}
                  <span {...edit(`skills.${group.id}.skills`)}>{group.skills.join(", ")}</span>
                </p>
              ))}
            </div>
          </section>
        )
      );
    },
    projects: () =>
      projects.length > 0 && (
        <section className={v.sectionGapClass}>
          <EditableHeading
            section="projects"
            value={headings.projects}
            className={v.sectionTitleClass}
            readOnly={readOnly}
          />
          <div className="space-y-3">
            {projects.map((project) => (
              <div key={project.id}>
                <div className={v.itemTitleClass}>
                  <span {...edit(`projects.${project.id}.name`)}>{project.name || "Project Name"}</span>
                  {project.link && (
                    <span
                      {...edit(`projects.${project.id}.link`)}
                      className="ml-1 font-normal text-slate-500"
                    >
                      ({project.link})
                    </span>
                  )}
                </div>
                {project.bullets.filter(Boolean).length > 0 && (
                  <ul className="mt-1 list-disc space-y-0.5 pl-4">
                    {withIndex(project.bullets).map(({ text, index }) => (
                      <li
                        key={index}
                        {...edit(`projects.${project.id}.bullet.${index}`)}
                        className={v.bulletClass}
                      >
                        {text}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      ),
    certificates: () =>
      certificates.length > 0 && (
        <section className={v.sectionGapClass}>
          <EditableHeading
            section="certificates"
            value={headings.certificates}
            className={v.sectionTitleClass}
            readOnly={readOnly}
          />
          <div className="space-y-2">
            {certificates.map((cert) => (
              <div key={cert.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className={v.itemTitleClass}>
                    <span {...edit(`certificates.${cert.id}.name`)}>{cert.name || "Certificate Name"}</span>
                    {cert.issuer && (
                      <>
                        , <span {...edit(`certificates.${cert.id}.issuer`)}>{cert.issuer}</span>
                      </>
                    )}
                  </span>
                  <span
                    {...edit(`certificates.${cert.id}.date`)}
                    className={`whitespace-nowrap ${v.itemDateClass}`}
                  >
                    {cert.date}
                  </span>
                </div>
                {cert.link && (
                  <div {...edit(`certificates.${cert.id}.link`)} className={v.itemSubtitleClass}>
                    {cert.link}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ),
    achievements: () =>
      achievements.filter(Boolean).length > 0 && (
        <section className={v.sectionGapClass}>
          <EditableHeading
            section="achievements"
            value={headings.achievements}
            className={v.sectionTitleClass}
            readOnly={readOnly}
          />
          <ul className="list-disc space-y-0.5 pl-4">
            {withIndex(achievements).map(({ text, index }) => (
              <li key={index} {...edit(`achievements.bullet.${index}`)} className={v.bulletClass}>
                {text}
              </li>
            ))}
          </ul>
        </section>
      ),
  };

  return (
    <div
      id={elementId ?? undefined}
      className={`mx-auto w-full max-w-[8.5in] bg-white text-slate-900 ${v.containerClass}`}
      style={{ fontFamily: v.fontFamily }}
    >
      <header
        className={`${v.headerWrapClass} ${showPhotoSlot ? "flex items-center gap-5" : ""}`}
      >
        {showPhotoSlot &&
          (photoSrc ? (
            // A data URL the user uploaded — next/image adds nothing here.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              {...edit("personal.photo")}
              src={photoSrc}
              alt={personalInfo.fullName || "Profile photo"}
              className="h-[108px] w-[84px] shrink-0 object-cover"
            />
          ) : (
            <div
              aria-hidden
              className="flex h-[108px] w-[84px] shrink-0 items-end justify-center overflow-hidden bg-slate-200"
            >
              <svg viewBox="0 0 84 108" className="h-full w-full text-slate-400">
                <circle cx="42" cy="40" r="20" fill="currentColor" />
                <ellipse cx="42" cy="104" rx="36" ry="32" fill="currentColor" />
              </svg>
            </div>
          ))}
        <div className={showPhotoSlot ? "min-w-0 flex-1" : undefined}>
          <p className={v.nameClass}>
            <span {...edit("personal.fullName")}>{personalInfo.fullName || "Your Name"}</span>
          </p>
          {personalInfo.jobTitle && (
            <p className={v.jobTitleClass}>
              <span {...edit("personal.jobTitle")}>{personalInfo.jobTitle}</span>
            </p>
          )}
          {contactParts.length > 0 && (
            <p className={v.contactClass}>
              {contactParts.map((part, i) => (
                <Fragment key={part.field}>
                  {i > 0 && "  |  "}
                  <span {...edit(`personal.${part.field}`)}>{part.text}</span>
                </Fragment>
              ))}
            </p>
          )}
        </div>
      </header>

      {personalInfo.summary && (
        <section className={v.sectionGapClass}>
          <EditableHeading
            section="summary"
            value={headings.summary}
            className={v.sectionTitleClass}
            readOnly={readOnly}
          />
          <p {...edit("personal.summary")} className={v.paragraphClass}>
            {personalInfo.summary}
          </p>
        </section>
      )}

      {sectionOrder.map((sectionId) => (
        <Fragment key={sectionId}>{sectionRenderers[sectionId]()}</Fragment>
      ))}
    </div>
  );
}
