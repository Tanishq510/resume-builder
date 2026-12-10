import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { v4 as uuid } from "uuid";
import {
  CertificateEntry,
  EducationEntry,
  ExperienceEntry,
  PersonalInfo,
  ProjectEntry,
  ResumeData,
  SkillGroup,
} from "@/types/resume";
import { emptyResume, sampleResume } from "@/lib/sampleData";
import { TemplateId, defaultTemplateId } from "@/lib/templates";
import { SectionId, defaultSectionOrder } from "@/lib/sections";
import { ParsedResume } from "@/lib/resumeParser";
import type { ResumeTemplate } from "@/lib/resumeTemplates";
import { HeadingKey } from "@/lib/sectionHeadings";
import {
  conditionalStorage,
  setPersistenceMode,
} from "@/store/localStoragePersistence";

export type { SectionId } from "@/lib/sections";

export type SyncStatus = "idle" | "saving" | "saved" | "error";

// The subset of a `resumes` table row the store needs to start editing a
// cloud resume. Kept local (not imported from resumeApi.ts) so the store
// stays a pure consumer of plain data, with no dependency on the Supabase
// client module.
export interface CloudResumeRow {
  id: string;
  title: string;
  template_id: TemplateId;
  section_order: SectionId[];
  heading_overrides: Partial<Record<HeadingKey, string>>;
  data: ResumeData;
}

interface ResumeStore {
  resume: ResumeData;
  templateId: TemplateId;
  setTemplateId: (templateId: TemplateId) => void;
  updatePersonalInfo: (info: Partial<PersonalInfo>) => void;
  // Photo changes don't count as "editing the sample": a user can try a
  // photo on the sample/template content without it becoming "their" resume.
  updatePhoto: (photo: Pick<PersonalInfo, "photo" | "showPhoto">) => void;

  headingOverrides: Partial<Record<HeadingKey, string>>;
  setHeadingOverride: (key: HeadingKey, text: string | null) => void;

  addExperience: () => void;
  updateExperience: (id: string, entry: Partial<ExperienceEntry>) => void;
  removeExperience: (id: string) => void;

  addEducation: () => void;
  updateEducation: (id: string, entry: Partial<EducationEntry>) => void;
  removeEducation: (id: string) => void;

  addProject: () => void;
  updateProject: (id: string, entry: Partial<ProjectEntry>) => void;
  removeProject: (id: string) => void;

  addSkillGroup: () => void;
  updateSkillGroupName: (id: string, name: string) => void;
  removeSkillGroup: (id: string) => void;
  addSkillToGroup: (groupId: string, skill: string) => void;
  removeSkillFromGroup: (groupId: string, skill: string) => void;

  addCertificate: () => void;
  updateCertificate: (id: string, entry: Partial<CertificateEntry>) => void;
  removeCertificate: (id: string) => void;

  setAchievements: (achievements: string[]) => void;

  sectionOrder: SectionId[];
  reorderSections: (from: number, to: number) => void;

  isSamplePreview: boolean;

  loadSample: () => void;
  clearAll: () => void;
  importResume: (parsed: ParsedResume) => void;
  // Restores a full snapshot from a JSON export (content + layout + order +
  // headings). Unlike importResume, nothing from the current resume is kept.
  restoreSnapshot: (snapshot: {
    resume: ResumeData;
    templateId: TemplateId;
    sectionOrder: SectionId[];
    headingOverrides: Partial<Record<HeadingKey, string>>;
  }) => void;

  // From the /templates gallery. "content" replaces the editor with the
  // template's starter content (sample text the user edits); "style" keeps
  // the user's own content and only switches layout, section order and
  // photo visibility.
  applyTemplate: (template: ResumeTemplate, mode: "content" | "style") => void;

  // Cloud resume mode: null means "editing the anonymous local draft"
  // (today's behavior, unchanged). Non-null means the store's resume/
  // templateId/sectionOrder/headingOverrides fields hold a signed-in user's
  // cloud resume instead, and local persistence for them is suspended (see
  // localStoragePersistence.ts) so the anonymous draft underneath is never
  // overwritten.
  activeResumeId: string | null;
  activeResumeTitle: string | null;
  syncStatus: SyncStatus;
  setSyncStatus: (status: SyncStatus) => void;
  loadCloudResume: (row: CloudResumeRow) => void;
  exitCloudResume: () => void;

  // True while CloudResumeLoader is fetching a specific cloud resume. The
  // editor page uses this to show a loading overlay instead of briefly
  // flashing whatever was already in memory (sample/local draft, or a
  // previously loaded resume) before the real content swaps in.
  cloudResumeLoading: boolean;
  setCloudResumeLoading: (loading: boolean) => void;
}

// Template content is shared, static data: give every entry a fresh id so
// two resumes started from the same template never share ids.
function cloneWithFreshIds(data: ResumeData): ResumeData {
  return {
    personalInfo: { ...data.personalInfo },
    experience: data.experience.map((e) => ({ ...e, id: uuid(), bullets: [...e.bullets] })),
    education: data.education.map((e) => ({ ...e, id: uuid() })),
    skills: data.skills.map((g) => ({ ...g, id: uuid(), skills: [...g.skills] })),
    projects: data.projects.map((p) => ({ ...p, id: uuid(), bullets: [...p.bullets] })),
    certificates: data.certificates.map((c) => ({ ...c, id: uuid() })),
    achievements: [...data.achievements],
  };
}

function mergePersonalInfo(
  base: PersonalInfo,
  incoming: Partial<PersonalInfo>
): PersonalInfo {
  const result = { ...base };
  (Object.keys(incoming) as (keyof PersonalInfo)[]).forEach((key) => {
    const value = incoming[key];
    if (typeof value === "string" && value.trim()) {
      (result as Record<keyof PersonalInfo, unknown>)[key] = value;
    }
  });
  return result;
}

export const useResumeStore = create<ResumeStore>()(
  persist(
    (set, get) => ({
      resume: sampleResume,
      isSamplePreview: true,
      templateId: defaultTemplateId,
      sectionOrder: defaultSectionOrder,
      setTemplateId: (templateId) => set({ templateId }),

      activeResumeId: null,
      activeResumeTitle: null,
      syncStatus: "idle",
      setSyncStatus: (status) => set({ syncStatus: status }),

      cloudResumeLoading: false,
      setCloudResumeLoading: (loading) => set({ cloudResumeLoading: loading }),

      loadCloudResume: (row) => {
        setPersistenceMode("disabled");
        set({
          resume: row.data,
          templateId: row.template_id,
          sectionOrder: row.section_order,
          headingOverrides: row.heading_overrides,
          activeResumeId: row.id,
          activeResumeTitle: row.title,
          isSamplePreview: false,
          syncStatus: "idle",
          cloudResumeLoading: false,
        });
      },

      exitCloudResume: () => {
        if (!get().activeResumeId) return;
        setPersistenceMode("local");
        set({ activeResumeId: null, activeResumeTitle: null, syncStatus: "idle" });
        // Re-read the anonymous draft back from localStorage, since the
        // in-memory fields currently hold the cloud resume we just left.
        void useResumeStore.persist.rehydrate();
      },

      headingOverrides: {},
      setHeadingOverride: (key, text) =>
        set((state) => {
          const next = { ...state.headingOverrides };
          if (text === null) {
            delete next[key];
          } else {
            next[key] = text;
          }
          return { headingOverrides: next };
        }),

      updatePersonalInfo: (info) =>
        set((state) => ({
          resume: {
            ...state.resume,
            personalInfo: { ...state.resume.personalInfo, ...info },
          },
          isSamplePreview: false,
        })),

      updatePhoto: (photo) =>
        set((state) => ({
          resume: {
            ...state.resume,
            personalInfo: { ...state.resume.personalInfo, ...photo },
          },
        })),

      addExperience: () =>
        set((state) => ({
          resume: {
            ...state.resume,
            experience: [
              ...state.resume.experience,
              {
                id: uuid(),
                company: "",
                role: "",
                location: "",
                startDate: "",
                endDate: "",
                current: false,
                bullets: [""],
              },
            ],
          },
          isSamplePreview: false,
        })),

      updateExperience: (id, entry) =>
        set((state) => ({
          resume: {
            ...state.resume,
            experience: state.resume.experience.map((e) =>
              e.id === id ? { ...e, ...entry } : e
            ),
          },
          isSamplePreview: false,
        })),

      removeExperience: (id) =>
        set((state) => ({
          resume: {
            ...state.resume,
            experience: state.resume.experience.filter((e) => e.id !== id),
          },
          isSamplePreview: false,
        })),

      addEducation: () =>
        set((state) => ({
          resume: {
            ...state.resume,
            education: [
              ...state.resume.education,
              {
                id: uuid(),
                school: "",
                degree: "",
                field: "",
                location: "",
                startDate: "",
                endDate: "",
                details: "",
              },
            ],
          },
          isSamplePreview: false,
        })),

      updateEducation: (id, entry) =>
        set((state) => ({
          resume: {
            ...state.resume,
            education: state.resume.education.map((e) =>
              e.id === id ? { ...e, ...entry } : e
            ),
          },
          isSamplePreview: false,
        })),

      removeEducation: (id) =>
        set((state) => ({
          resume: {
            ...state.resume,
            education: state.resume.education.filter((e) => e.id !== id),
          },
          isSamplePreview: false,
        })),

      addProject: () =>
        set((state) => ({
          resume: {
            ...state.resume,
            projects: [
              ...state.resume.projects,
              { id: uuid(), name: "", link: "", bullets: [""] },
            ],
          },
          isSamplePreview: false,
        })),

      updateProject: (id, entry) =>
        set((state) => ({
          resume: {
            ...state.resume,
            projects: state.resume.projects.map((p) =>
              p.id === id ? { ...p, ...entry } : p
            ),
          },
          isSamplePreview: false,
        })),

      removeProject: (id) =>
        set((state) => ({
          resume: {
            ...state.resume,
            projects: state.resume.projects.filter((p) => p.id !== id),
          },
          isSamplePreview: false,
        })),

      addSkillGroup: () =>
        set((state) => ({
          resume: {
            ...state.resume,
            skills: [
              ...state.resume.skills,
              { id: uuid(), name: "", skills: [] },
            ],
          },
          isSamplePreview: false,
        })),

      updateSkillGroupName: (id, name) =>
        set((state) => ({
          resume: {
            ...state.resume,
            skills: state.resume.skills.map((g) =>
              g.id === id ? { ...g, name } : g
            ),
          },
          isSamplePreview: false,
        })),

      removeSkillGroup: (id) =>
        set((state) => ({
          resume: {
            ...state.resume,
            skills: state.resume.skills.filter((g) => g.id !== id),
          },
          isSamplePreview: false,
        })),

      addSkillToGroup: (groupId, skill) =>
        set((state) => ({
          resume: {
            ...state.resume,
            skills: state.resume.skills.map((g) =>
              g.id === groupId && !g.skills.includes(skill)
                ? { ...g, skills: [...g.skills, skill] }
                : g
            ),
          },
          isSamplePreview: false,
        })),

      removeSkillFromGroup: (groupId, skill) =>
        set((state) => ({
          resume: {
            ...state.resume,
            skills: state.resume.skills.map((g) =>
              g.id === groupId
                ? { ...g, skills: g.skills.filter((s) => s !== skill) }
                : g
            ),
          },
          isSamplePreview: false,
        })),

      addCertificate: () =>
        set((state) => ({
          resume: {
            ...state.resume,
            certificates: [
              ...state.resume.certificates,
              { id: uuid(), name: "", issuer: "", date: "", link: "" },
            ],
          },
          isSamplePreview: false,
        })),

      updateCertificate: (id, entry) =>
        set((state) => ({
          resume: {
            ...state.resume,
            certificates: state.resume.certificates.map((c) =>
              c.id === id ? { ...c, ...entry } : c
            ),
          },
          isSamplePreview: false,
        })),

      removeCertificate: (id) =>
        set((state) => ({
          resume: {
            ...state.resume,
            certificates: state.resume.certificates.filter((c) => c.id !== id),
          },
          isSamplePreview: false,
        })),

      setAchievements: (achievements) =>
        set((state) => ({
          resume: { ...state.resume, achievements },
          isSamplePreview: false,
        })),

      reorderSections: (from, to) =>
        set((state) => {
          const next = [...state.sectionOrder];
          const [moved] = next.splice(from, 1);
          next.splice(to, 0, moved);
          return { sectionOrder: next };
        }),

      loadSample: () => set({ resume: sampleResume, isSamplePreview: true }),
      clearAll: () =>
        set({
          resume: emptyResume,
          isSamplePreview: false,
          sectionOrder: defaultSectionOrder,
        }),

      applyTemplate: (template, mode) => {
        const state = get();
        const existingPhoto = state.resume.personalInfo.photo;

        if (mode === "style") {
          set({
            templateId: template.layout,
            resume: {
              ...state.resume,
              personalInfo: {
                ...state.resume.personalInfo,
                showPhoto: template.photo,
              },
            },
          });
          return;
        }

        // Starting from template content always lands in the anonymous
        // local draft. If a cloud resume was open, leave cloud mode first
        // (without the rehydrate exitCloudResume does, since we're about to
        // overwrite the in-memory fields anyway) so the synced resume in the
        // account is never touched.
        if (state.activeResumeId) {
          setPersistenceMode("local");
        }
        const resume = cloneWithFreshIds(template.resume);
        // Keep a photo the user already uploaded — it's theirs, not sample
        // content — and show it only if this template is a photo template.
        resume.personalInfo.photo = existingPhoto || undefined;
        resume.personalInfo.showPhoto = template.photo;
        set({
          resume,
          templateId: template.layout,
          sectionOrder: [...template.sectionOrder],
          headingOverrides: { ...template.headingOverrides },
          isSamplePreview: true,
          activeResumeId: null,
          activeResumeTitle: null,
          syncStatus: "idle",
        });
      },

      restoreSnapshot: (snapshot) =>
        set({
          resume: snapshot.resume,
          templateId: snapshot.templateId,
          sectionOrder: snapshot.sectionOrder,
          headingOverrides: snapshot.headingOverrides,
          isSamplePreview: false,
        }),

      importResume: (parsed) =>
        set((state) => ({
          resume: {
            personalInfo: mergePersonalInfo(
              state.resume.personalInfo,
              parsed.personalInfo
            ),
            experience: parsed.experience.length
              ? parsed.experience
              : state.resume.experience,
            education: parsed.education.length
              ? parsed.education
              : state.resume.education,
            skills: parsed.skills.length ? parsed.skills : state.resume.skills,
            projects: parsed.projects.length
              ? parsed.projects
              : state.resume.projects,
            certificates: parsed.certificates.length
              ? parsed.certificates
              : state.resume.certificates,
            achievements: parsed.achievements.length
              ? parsed.achievements
              : state.resume.achievements,
          },
          isSamplePreview: false,
        })),
    }),
    {
      name: "ats-resume-builder-data",
      version: 4,
      storage: createJSONStorage(() => conditionalStorage),
      // Never persist cloud-mode fields; a freshly loaded anonymous session
      // always starts in local mode with no active cloud resume.
      // An untouched sample belongs to us, not the visitor: always show the
      // current one, so a browser that cached an older sample (with
      // different placeholder details) never keeps showing it.
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<ResumeStore>;
        return saved.isSamplePreview
          ? { ...current, ...saved, resume: sampleResume }
          : { ...current, ...saved };
      },
      partialize: (state) => ({
        resume: state.resume,
        isSamplePreview: state.isSamplePreview,
        templateId: state.templateId,
        sectionOrder: state.sectionOrder,
        headingOverrides: state.headingOverrides,
      }),
      migrate: (persistedState) => {
        const state = persistedState as {
          resume?: {
            skills?: unknown;
            achievements?: unknown;
            certificates?: unknown;
          };
          sectionOrder?: SectionId[];
          headingOverrides?: Partial<Record<HeadingKey, string>>;
          activeResumeId?: string | null;
          activeResumeTitle?: string | null;
          syncStatus?: SyncStatus;
        };
        if (state.activeResumeId === undefined) state.activeResumeId = null;
        if (state.activeResumeTitle === undefined) state.activeResumeTitle = null;
        if (state.syncStatus === undefined) state.syncStatus = "idle";
        const resume = state.resume;
        if (resume) {
          if (
            Array.isArray(resume.skills) &&
            (resume.skills.length === 0 || typeof resume.skills[0] === "string")
          ) {
            const flatSkills = resume.skills as string[];
            resume.skills = flatSkills.length
              ? [{ id: uuid(), name: "", skills: flatSkills } satisfies SkillGroup]
              : [{ id: uuid(), name: "", skills: [] } satisfies SkillGroup];
          }
          if (!Array.isArray(resume.achievements)) {
            resume.achievements = [];
          }
          if (!Array.isArray(resume.certificates)) {
            resume.certificates = [];
          }
        }
        if (
          state.sectionOrder &&
          !state.sectionOrder.includes("achievements")
        ) {
          state.sectionOrder = [...state.sectionOrder, "achievements"];
        }
        if (
          state.sectionOrder &&
          !state.sectionOrder.includes("certificates")
        ) {
          const achievementsIndex = state.sectionOrder.indexOf("achievements");
          const insertAt =
            achievementsIndex === -1
              ? state.sectionOrder.length
              : achievementsIndex;
          state.sectionOrder = [
            ...state.sectionOrder.slice(0, insertAt),
            "certificates",
            ...state.sectionOrder.slice(insertAt),
          ];
        }
        if (!state.headingOverrides || typeof state.headingOverrides !== "object") {
          state.headingOverrides = {};
        }
        return state as ResumeStore;
      },
    }
  )
);
