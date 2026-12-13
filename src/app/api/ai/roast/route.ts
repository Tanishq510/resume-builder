import OpenAI from "openai";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isPaidFeaturesLive } from "@/lib/billing/plans";
import {
  ROAST_LIMITS,
  ROAST_MIN_CONTENT_CHARS,
  isRoastTone,
  writtenContentLength,
  type RoastResponse,
  type RoastResult,
} from "@/lib/ai/roastShared";
import {
  ROAST_SCHEMA,
  roastInputHash,
  roastInstructions,
  validateRoastOutput,
} from "@/lib/ai/roast";
import { DEFAULT_TAILOR_MODEL, buildAiInput, tailorCostUsd } from "@/lib/ai/tailor";
import type { ResumeData } from "@/types/resume";

// "Roast my resume" in one of four tones (paid plans only).
//   1. signed-in user + paid plan + fair-use cap + rate limit: ai_begin()
//      reserves one use atomically, or returns the earlier roast of the
//      exact same resume in the same tone for free
//   2. OpenAI returns strict JSON (no name or contact details are sent)
//   3. quotes are checked against the resume; clean tones get any stray
//      swearing masked
//   4. ai_finish() records tokens + cost; failures are refunded

export const maxDuration = 90; // one roast usually takes 10–20 s

const MAX_BODY_CHARS = 300_000;

function reply(status: number, body: RoastResponse) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function looksLikeResume(r: unknown): r is ResumeData {
  if (!r || typeof r !== "object") return false;
  const x = r as Record<string, unknown>;
  return (
    !!x.personalInfo &&
    typeof x.personalInfo === "object" &&
    ["experience", "education", "skills", "projects", "certificates", "achievements"].every((k) =>
      Array.isArray(x[k])
    )
  );
}

export async function POST(request: Request) {
  if (!isPaidFeaturesLive()) return reply(404, { ok: false, error: "not_found" });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return reply(401, { ok: false, error: "sign_in_required" });

  const raw = await request.text();
  if (raw.length > MAX_BODY_CHARS) return reply(413, { ok: false, error: "invalid_request" });
  let body: { resume?: unknown; tone?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return reply(400, { ok: false, error: "invalid_request" });
  }
  if (!looksLikeResume(body.resume) || !isRoastTone(body.tone)) {
    return reply(400, { ok: false, error: "invalid_request" });
  }
  const resume = body.resume;
  const tone = body.tone;
  if (writtenContentLength(resume) < ROAST_MIN_CONTENT_CHARS) {
    return reply(400, { ok: false, error: "resume_too_short" });
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    console.error("[ai/roast] OPENAI_API_KEY is not set");
    return reply(500, { ok: false, error: "server_misconfigured" });
  }
  let admin;
  try {
    admin = createAdminClient();
  } catch (err) {
    console.error("[ai/roast]", err);
    return reply(500, { ok: false, error: "server_misconfigured" });
  }

  const model =
    process.env.OPENAI_ROAST_MODEL?.trim() ||
    process.env.OPENAI_TAILOR_MODEL?.trim() ||
    DEFAULT_TAILOR_MODEL;
  const { input } = buildAiInput(resume);

  // --- 1. reserve one use -------------------------------------------------
  const { data: begin, error: beginError } = await admin.rpc("ai_begin", {
    p_user: user.id,
    p_action: "roast",
    p_input_hash: roastInputHash(model, tone, input),
    p_limits: ROAST_LIMITS,
  });
  if (beginError || !begin || typeof begin !== "object") {
    console.error("[ai/roast] ai_begin failed", beginError?.message);
    return reply(500, { ok: false, error: "ai_failed" });
  }
  const b = begin as {
    status: string;
    usage_id?: string;
    result?: RoastResult;
    remaining?: number;
    limit?: number;
    days?: number;
  };
  switch (b.status) {
    case "no_plan":
      return reply(402, { ok: false, error: "upgrade_required" });
    case "rate_limited":
      return reply(429, { ok: false, error: "rate_limited" });
    case "limit_reached":
      return reply(429, { ok: false, error: "limit_reached", limit: b.limit, days: b.days });
    case "cached":
      return reply(200, { ok: true, result: b.result as RoastResult, cached: true, remaining: null });
    case "ok":
      break;
    default:
      console.error("[ai/roast] unexpected ai_begin status", b.status);
      return reply(500, { ok: false, error: "ai_failed" });
  }
  const usageId = b.usage_id as string;

  // --- 2–4. call the model, clean up, record --------------------------------
  let usage: Parameters<typeof tailorCostUsd>[1] = {};
  try {
    const openai = new OpenAI({ apiKey, timeout: 75_000, maxRetries: 1 });
    const response = await openai.responses.create({
      model,
      instructions: roastInstructions(tone),
      input: JSON.stringify({ resume: input }),
      text: {
        format: {
          type: "json_schema",
          name: "resume_roast",
          strict: true,
          schema: ROAST_SCHEMA as unknown as Record<string, unknown>,
        },
      },
      reasoning: { effort: "low" },
      max_output_tokens: 4000,
      store: false, // don't keep resumes on OpenAI's side
    });
    usage = response.usage ?? {};

    if (response.status !== "completed" || !response.output_text) {
      throw new Error(`model response ${response.status ?? "unknown"}`);
    }
    const result = validateRoastOutput(JSON.parse(response.output_text), resume, tone);

    const cost = tailorCostUsd(model, usage);
    const { error: finishError } = await admin.rpc("ai_finish", {
      p_usage_id: usageId,
      p_ok: true,
      p_model: model,
      p_input_tokens: cost.input,
      p_cached_input_tokens: cost.cached,
      p_output_tokens: cost.output,
      p_cost_usd: cost.cost,
      p_result: result as never,
    });
    if (finishError) console.error("[ai/roast] ai_finish failed", finishError.message);

    return reply(200, { ok: true, result, cached: false, remaining: b.remaining ?? null });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[ai/roast] failed, refunding", usageId, message);
    const cost = tailorCostUsd(model, usage);
    await admin.rpc("ai_finish", {
      p_usage_id: usageId,
      p_ok: false,
      p_model: model,
      p_input_tokens: cost.input,
      p_cached_input_tokens: cost.cached,
      p_output_tokens: cost.output,
      p_cost_usd: cost.cost,
      p_error: message,
    });
    return reply(502, { ok: false, error: "ai_failed" });
  }
}
