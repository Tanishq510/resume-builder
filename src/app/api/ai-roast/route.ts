import { NextResponse } from "next/server";
import { ResumeData } from "@/types/resume";
import { RoastResult } from "@/types/aiBuilder";

const SERVICE_URL = process.env.AI_BUILDER_SERVICE_URL ?? "http://localhost:8000";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const resume = body?.resume as ResumeData | undefined;

  if (!resume) {
    return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
  }

  let serviceResponse: Response;
  try {
    serviceResponse = await fetch(`${SERVICE_URL}/roast`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resume }),
    });
  } catch {
    return NextResponse.json({ error: "SERVICE_UNREACHABLE" }, { status: 502 });
  }

  if (!serviceResponse.ok) {
    return NextResponse.json({ error: "ROAST_FAILED" }, { status: 502 });
  }

  const data = await serviceResponse.json();

  const result: RoastResult = {
    headline: data.headline,
    roastLines: data.roast_lines,
    savagery: data.savagery,
    silverLining: data.silver_lining,
  };

  return NextResponse.json(result);
}
