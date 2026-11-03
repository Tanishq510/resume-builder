import { NextResponse } from "next/server";
import { ResumeData } from "@/types/resume";
import { JobTailorResult } from "@/types/aiBuilder";

const SERVICE_URL = process.env.AI_BUILDER_SERVICE_URL ?? "http://localhost:8000";
const MIN_JD_LENGTH = 50;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const resume = body?.resume as ResumeData | undefined;
  const jobDescription =
    typeof body?.jobDescription === "string" ? body.jobDescription.trim() : "";

  if (!resume || jobDescription.length < MIN_JD_LENGTH) {
    return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
  }

  let serviceResponse: Response;
  try {
    serviceResponse = await fetch(`${SERVICE_URL}/tailor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resume, job_description: jobDescription }),
    });
  } catch {
    return NextResponse.json({ error: "SERVICE_UNREACHABLE" }, { status: 502 });
  }

  if (!serviceResponse.ok) {
    return NextResponse.json({ error: "TAILOR_FAILED" }, { status: 502 });
  }

  const data = await serviceResponse.json();

  const result: JobTailorResult = {
    matchScore: data.match_score,
    matchedKeywords: data.matched_keywords,
    missingKeywords: data.missing_keywords,
    summary: data.summary,
    experience: data.experience,
    skillsSuggestions: data.skills_suggestions,
    notes: data.notes,
  };

  return NextResponse.json(result);
}
