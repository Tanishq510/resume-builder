import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardClient } from "@/app/dashboard/DashboardClient";
import type { ResumeSummary } from "@/lib/cloud/resumeApi";
import type { TemplateId } from "@/lib/templates";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data } = await supabase
    .from("resumes")
    .select("id, title, template_id, created_at, updated_at")
    .order("updated_at", { ascending: false });

  const initialResumes: ResumeSummary[] = (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    templateId: row.template_id as TemplateId,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  return <DashboardClient initialResumes={initialResumes} />;
}
