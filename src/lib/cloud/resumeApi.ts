import { createClient } from "@/lib/supabase/client";
import type { Json, Tables, TablesUpdate } from "@/types/supabase";
import type { ResumeData } from "@/types/resume";
import type { TemplateId } from "@/lib/templates";
import type { SectionId } from "@/lib/sections";
import type { HeadingKey } from "@/lib/sectionHeadings";
import type { CloudResumeRow } from "@/store/resumeStore";

export interface ResumeSummary {
  id: string;
  title: string;
  templateId: TemplateId;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeFields {
  title: string;
  templateId: TemplateId;
  sectionOrder: SectionId[];
  headingOverrides: Partial<Record<HeadingKey, string>>;
  data: ResumeData;
}

function toSummary(row: {
  id: string;
  title: string;
  template_id: string;
  created_at: string;
  updated_at: string;
}): ResumeSummary {
  return {
    id: row.id,
    title: row.title,
    templateId: row.template_id as TemplateId,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toCloudResumeRow(row: Tables<"resumes">): CloudResumeRow {
  return {
    id: row.id,
    title: row.title,
    template_id: row.template_id as TemplateId,
    section_order: row.section_order as unknown as SectionId[],
    heading_overrides: row.heading_overrides as unknown as Partial<
      Record<HeadingKey, string>
    >,
    data: row.data as unknown as ResumeData,
  };
}

export async function listResumes(): Promise<ResumeSummary[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("resumes")
    .select("id, title, template_id, created_at, updated_at")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(toSummary);
}

export async function getResume(id: string): Promise<CloudResumeRow | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("resumes")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return toCloudResumeRow(data);
}

export async function createResume(
  fields: ResumeFields
): Promise<CloudResumeRow> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Must be signed in to create a cloud resume");

  const { data, error } = await supabase
    .from("resumes")
    .insert({
      user_id: user.id,
      title: fields.title,
      template_id: fields.templateId,
      section_order: fields.sectionOrder as unknown as NonNullable<Json>,
      heading_overrides: fields.headingOverrides as unknown as NonNullable<Json>,
      data: fields.data as unknown as NonNullable<Json>,
    })
    .select("*")
    .single();
  if (error) throw error;
  return toCloudResumeRow(data);
}

export async function updateResume(
  id: string,
  patch: Partial<ResumeFields>
): Promise<void> {
  const supabase = createClient();
  const update: TablesUpdate<"resumes"> = {};
  if (patch.title !== undefined) update.title = patch.title;
  if (patch.templateId !== undefined) update.template_id = patch.templateId;
  if (patch.sectionOrder !== undefined)
    update.section_order = patch.sectionOrder as unknown as NonNullable<Json>;
  if (patch.headingOverrides !== undefined)
    update.heading_overrides = patch.headingOverrides as unknown as NonNullable<Json>;
  if (patch.data !== undefined)
    update.data = patch.data as unknown as NonNullable<Json>;

  const { error } = await supabase.from("resumes").update(update).eq("id", id);
  if (error) throw error;
}

export async function deleteResume(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("resumes").delete().eq("id", id);
  if (error) throw error;
}
