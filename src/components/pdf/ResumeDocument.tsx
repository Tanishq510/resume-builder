import { Fragment } from "react";
import { Document, Image, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { ResumeData } from "@/types/resume";
import { TemplateId, defaultTemplateId } from "@/lib/templates";
import { SectionId, defaultSectionOrder } from "@/lib/sections";
import { PdfVariant, pdfVariants } from "@/components/pdf/pdfVariants";
import { HeadingKey, resolveHeadings } from "@/lib/sectionHeadings";

function createStyles(v: PdfVariant) {
  const accent = v.accent;
  const bleed = v.header.bleed
    ? {
        marginTop: -v.page.paddingVertical,
        marginHorizontal: -v.page.paddingHorizontal,
        paddingHorizontal: v.page.paddingHorizontal,
        paddingTop: v.header.paddingTop ?? 24,
      }
    : {};
  const t = v.sectionTitle;
  return StyleSheet.create({
    page: {
      paddingTop: v.page.paddingVertical,
      paddingBottom: v.page.paddingVertical,
      paddingHorizontal: v.page.paddingHorizontal,
      fontFamily: v.page.fontFamily,
      fontSize: v.body.fontSize,
      color: "#1e293b",
    },
    header: {
      marginBottom: v.header.marginBottom,
      paddingBottom: v.header.paddingBottom,
      borderBottomWidth: v.header.borderBottom ? v.header.borderWidth : 0,
      borderBottomColor: v.header.borderColor ?? accent ?? "#334155",
      alignItems: v.header.align,
      ...(v.header.background ? { backgroundColor: v.header.background } : {}),
      ...bleed,
    },
    headerWithPhoto: {
      flexDirection: "row",
      alignItems: "center",
    },
    headerText: {
      flex: 1,
      alignItems: v.header.align,
    },
    // Without a photo the name/title/contact block must span the full width,
    // or a centred header shrinks to its widest line and everything in it
    // ends up left-aligned (Modern, Classic and Compact all broke this way).
    headerTextFull: {
      alignSelf: "stretch",
      alignItems: v.header.align,
    },
    // 35 × 45 mm passport ratio (7:9), matching src/lib/photo.ts.
    photo: {
      width: 63,
      height: 81,
      marginRight: 14,
      objectFit: "cover",
    },
    name: {
      fontSize: v.name.fontSize,
      fontFamily: v.name.fontFamily,
      letterSpacing: v.name.letterSpacing,
      textAlign: v.header.textAlign,
      textTransform: v.name.uppercase ? "uppercase" : "none",
      color: v.header.textColor ?? accent ?? "#1e293b",
    },
    jobTitle: {
      fontSize: v.jobTitle.fontSize,
      fontFamily: v.jobTitle.fontFamily,
      marginTop: v.jobTitle.marginTop,
      color: v.jobTitle.color ?? v.header.subtleColor ?? "#475569",
      textAlign: v.header.textAlign,
      textTransform: v.jobTitle.uppercase ? "uppercase" : "none",
      letterSpacing: v.jobTitle.letterSpacing ?? 0,
    },
    contact: {
      fontSize: v.contact.fontSize,
      marginTop: v.contact.marginTop,
      color: v.header.subtleColor ?? "#475569",
      textAlign: v.header.textAlign,
    },
    section: {
      marginBottom: v.sectionGap,
    },
    sectionTitle: {
      fontSize: t.fontSize,
      fontFamily: t.fontFamily,
      textTransform: t.uppercase ? "uppercase" : "none",
      letterSpacing: t.letterSpacing,
      marginBottom: t.marginBottom,
      textAlign: t.align ?? "left",
      paddingTop: t.paddingVertical ?? 0,
      paddingBottom: t.paddingVertical ?? (t.borderBottom ? 2 : 0),
      paddingLeft: t.paddingHorizontal ?? 0,
      paddingRight: t.paddingHorizontal ?? 0,
      borderBottomWidth: t.borderBottom ? (t.borderWidth ?? 1) : 0,
      borderTopWidth: t.borderTop ? (t.borderWidth ?? 1) : 0,
      borderLeftWidth: t.borderLeft ?? 0,
      borderColor: t.borderColor ?? accent ?? "#94a3b8",
      ...(t.background ? { backgroundColor: t.background } : {}),
      color: t.color ?? accent ?? "#1e293b",
    },
    itemRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-end",
    },
    itemTitle: {
      fontSize: v.itemTitle.fontSize,
      fontFamily: v.itemTitle.fontFamily,
    },
    itemDate: {
      fontSize: v.itemDate.fontSize,
      fontFamily: v.itemDate.fontFamily,
      color: v.itemDate.color ?? "#64748b",
      ...(v.itemDate.background
        ? { backgroundColor: v.itemDate.background, paddingHorizontal: 3, paddingVertical: 1, borderRadius: 2 }
        : {}),
    },
    itemSubtitle: {
      fontSize: v.itemSubtitle.fontSize,
      fontFamily: v.itemSubtitle.fontFamily,
      color: "#64748b",
      marginTop: 1,
    },
    bulletRow: {
      flexDirection: "row",
      marginTop: 3,
      paddingRight: 4,
    },
    bulletDot: {
      width: 10,
      fontSize: v.body.fontSize,
      fontFamily: v.body.fontFamily,
    },
    bulletText: {
      flex: 1,
      fontSize: v.body.fontSize,
      fontFamily: v.body.fontFamily,
      lineHeight: v.body.lineHeight,
    },
    paragraph: {
      fontSize: v.body.fontSize,
      fontFamily: v.body.fontFamily,
      lineHeight: v.body.lineHeight,
    },
    entry: {
      marginBottom: v.entryGap,
    },
    skillGroupName: {
      fontFamily: v.itemTitle.fontFamily,
    },
  });
}

function dateRange(start: string, end: string, current: boolean) {
  const endLabel = current ? "Present" : end;
  if (!start && !endLabel) return "";
  return [start, endLabel].filter(Boolean).join(" - ");
}

export function ResumeDocument({
  resume,
  templateId = defaultTemplateId,
  sectionOrder = defaultSectionOrder,
  headingOverrides = {},
}: {
  resume: ResumeData;
  templateId?: TemplateId;
  sectionOrder?: SectionId[];
  headingOverrides?: Partial<Record<HeadingKey, string>>;
}) {
  const {
    personalInfo,
    experience,
    education,
    skills,
    projects,
    certificates,
    achievements,
  } = resume;
  const variant = pdfVariants[templateId] ?? pdfVariants[defaultTemplateId];
  const styles = createStyles(variant);
  const headings = resolveHeadings(headingOverrides);
  const showPhoto = !!personalInfo.photo && personalInfo.showPhoto !== false;
  const contactParts = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.location,
    personalInfo.linkedin,
    personalInfo.website,
  ].filter(Boolean);

  const sectionRenderers: Record<SectionId, () => React.ReactNode> = {
    experience: () =>
      experience.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{headings.experience}</Text>
          {experience.map((exp) => (
            <View key={exp.id} style={styles.entry} wrap={false}>
              <View style={styles.itemRow}>
                <Text style={styles.itemTitle}>
                  {exp.role || "Job Title"}
                  {exp.company ? `, ${exp.company}` : ""}
                </Text>
                <Text style={styles.itemDate}>
                  {dateRange(exp.startDate, exp.endDate, exp.current)}
                </Text>
              </View>
              {!!exp.location && (
                <Text style={styles.itemSubtitle}>{exp.location}</Text>
              )}
              {exp.bullets
                .filter(Boolean)
                .map((bullet, i) => (
                  <View key={i} style={styles.bulletRow}>
                    <Text style={styles.bulletDot}>•</Text>
                    <Text style={styles.bulletText}>{bullet}</Text>
                  </View>
                ))}
            </View>
          ))}
        </View>
      ),
    education: () =>
      education.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{headings.education}</Text>
          {education.map((edu) => (
            <View key={edu.id} style={styles.entry} wrap={false}>
              <View style={styles.itemRow}>
                <Text style={styles.itemTitle}>
                  {[edu.degree, edu.field].filter(Boolean).join(", ") ||
                    "Degree"}
                  {edu.school ? ` - ${edu.school}` : ""}
                </Text>
                <Text style={styles.itemDate}>
                  {dateRange(edu.startDate, edu.endDate, false)}
                </Text>
              </View>
              {(edu.location || edu.details) && (
                <Text style={styles.itemSubtitle}>
                  {[edu.location, edu.details].filter(Boolean).join(" - ")}
                </Text>
              )}
            </View>
          ))}
        </View>
      ),
    skills: () => {
      const groups = skills.filter((g) => g.skills.length > 0);
      return (
        groups.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{headings.skills}</Text>
            {groups.map((group) => (
              <Text key={group.id} style={styles.paragraph}>
                {group.name ? (
                  <Text style={styles.skillGroupName}>{group.name}: </Text>
                ) : null}
                {group.skills.join(", ")}
              </Text>
            ))}
          </View>
        )
      );
    },
    projects: () =>
      projects.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{headings.projects}</Text>
          {projects.map((project) => (
            <View key={project.id} style={styles.entry} wrap={false}>
              <Text style={styles.itemTitle}>
                {project.name || "Project Name"}
                {project.link ? `  (${project.link})` : ""}
              </Text>
              {project.bullets
                .filter(Boolean)
                .map((bullet, i) => (
                  <View key={i} style={styles.bulletRow}>
                    <Text style={styles.bulletDot}>•</Text>
                    <Text style={styles.bulletText}>{bullet}</Text>
                  </View>
                ))}
            </View>
          ))}
        </View>
      ),
    certificates: () =>
      certificates.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{headings.certificates}</Text>
          {certificates.map((cert) => (
            <View key={cert.id} style={styles.entry} wrap={false}>
              <View style={styles.itemRow}>
                <Text style={styles.itemTitle}>
                  {cert.name || "Certificate Name"}
                  {cert.issuer ? `, ${cert.issuer}` : ""}
                </Text>
                <Text style={styles.itemDate}>{cert.date}</Text>
              </View>
              {!!cert.link && (
                <Text style={styles.itemSubtitle}>{cert.link}</Text>
              )}
            </View>
          ))}
        </View>
      ),
    achievements: () =>
      achievements.filter(Boolean).length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{headings.achievements}</Text>
          {achievements
            .filter(Boolean)
            .map((achievement, i) => (
              <View key={i} style={styles.bulletRow}>
                <Text style={styles.bulletDot}>•</Text>
                <Text style={styles.bulletText}>{achievement}</Text>
              </View>
            ))}
        </View>
      ),
  };

  return (
    <Document
      title={`${personalInfo.fullName || "Resume"} - Resume`}
      author={personalInfo.fullName || undefined}
    >
      <Page size="A4" style={styles.page}>
        <View
          style={showPhoto ? [styles.header, styles.headerWithPhoto] : styles.header}
        >
          {showPhoto && (
            // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image has no alt
            <Image src={personalInfo.photo} style={styles.photo} />
          )}
          <View style={showPhoto ? styles.headerText : styles.headerTextFull}>
            <Text style={styles.name}>{personalInfo.fullName || "Your Name"}</Text>
            {!!personalInfo.jobTitle && (
              <Text style={styles.jobTitle}>{personalInfo.jobTitle}</Text>
            )}
            {contactParts.length > 0 && (
              <Text style={styles.contact}>{contactParts.join("   |   ")}</Text>
            )}
          </View>
        </View>

        {!!personalInfo.summary && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{headings.summary}</Text>
            <Text style={styles.paragraph}>{personalInfo.summary}</Text>
          </View>
        )}

        {sectionOrder.map((sectionId) => (
          <Fragment key={sectionId}>{sectionRenderers[sectionId]()}</Fragment>
        ))}
      </Page>
    </Document>
  );
}
