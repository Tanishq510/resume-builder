import OpenAI from "openai";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isPaidFeaturesLive } from "@/lib/billing/plans";
import {
  JD_MAX_CHARS,
  JD_MIN_CHARS,
  TAILOR_LIMITS,
  type TailorResponse,
  type TailorResult,
} from "@/lib/ai/tailorShared";
import {
  DEFAULT_TAILOR_MODEL,
  TAILOR_INSTRUCTIONS,
  TAILOR_SCHEMA,
  buildAiInput,
  normalizeJobDescription,
  tailorCostUsd,
  tailorInputHash,
  validateTailorOutput,
} from "@/lib/ai/tailor";
import type { ResumeData } from "@/types/resume";

// "Tailor my resume to this job" (paid plans only).
//   1. signed-in user + paid plan + fair-use cap + rate limit: ai_begin()
//      reserves one use atomically (or returns a cached identical result)
//   2. OpenAI (GPT-6.1 Terra by default) returns strict JSON (no contact details are sent)
//   3. every suggestion is checked against the original resume; anything
//      that changes facts is dropped
//   4. ai_finish() records tokens + cost; failures are refunded
// The browser then shows each change for the user to accept or reject.

export const maxDuration = 120; // one call usually takes 20–40 s

const MAX_BODY_CHARS = 300_000;

function reply(status: number, body: TailorResponse) {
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
  let body: { resume?: unknown; jobDescription?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return reply(400, { ok: false, error: "invalid_request" });
  }
  if (!looksLikeResume(body.resume) || typeof body.jobDescription !== "string") {
    return reply(400, { ok: false, error: "invalid_request" });
  }
  const resume = body.resume;
  const jd = normalizeJobDescription(body.jobDescription);
  if (jd.length < JD_MIN_CHARS) return reply(400, { ok: false, error: "job_description_too_short" });
  if (jd.length > JD_MAX_CHARS) return reply(400, { ok: false, error: "job_description_too_long" });

  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    console.error("[ai/tailor] OPENAI_API_KEY is not set");
    return reply(500, { ok: false, error: "server_misconfigured" });
  }
  let admin;
  try {
    admin = createAdminClient();
  } catch (err) {
    console.error("[ai/tailor]", err);
    return reply(500, { ok: false, error: "server_misconfigured" });
  }

  const model = process.env.OPENAI_TAILOR_MODEL?.trim() || DEFAULT_TAILOR_MODEL;
  const { input, ids } = buildAiInput(resume);
  const inputHash = tailorInputHash(model, input, jd);

  // --- 1. reserve one use -------------------------------------------------
  const { data: begin, error: beginError } = await admin.rpc("ai_begin", {
    p_user: user.id,
    p_action: "tailor",
    p_input_hash: inputHash,
    p_limits: TAILOR_LIMITS,
  });
  if (beginError || !begin || typeof begin !== "object") {
    console.error("[ai/tailor] ai_begin failed", beginError?.message);
    return reply(500, { ok: false, error: "ai_failed" });
  }
  const b = begin as {
    status: string;
    usage_id?: string;
    result?: TailorResult;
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
      return reply(200, { ok: true, result: b.result as TailorResult, cached: true, remaining: null });
    case "ok":
      break;
    default:
      console.error("[ai/tailor] unexpected ai_begin status", b.status);
      return reply(500, { ok: false, error: "ai_failed" });
  }
  const usageId = b.usage_id as string;

  // --- 2–4. call the model, validate, record ------------------------------
  let usage: Parameters<typeof tailorCostUsd>[1] = {};
  try {
    const openai = new OpenAI({ apiKey, timeout: 90_000, maxRetries: 1 });
    const response = await openai.responses.create({
      model,
      instructions: TAILOR_INSTRUCTIONS,
      input: JSON.stringify({ resume: input, job_description: jd }),
      text: {
        format: {
          type: "json_schema",
          name: "tailored_resume",
          strict: true,
          schema: TAILOR_SCHEMA as unknown as Record<string, unknown>,
        },
      },
      reasoning: { effort: "low" },
      max_output_tokens: 8000,
      store: false, // don't keep resumes on OpenAI's side
    });
    usage = response.usage ?? {};

    if (response.status !== "completed" || !response.output_text) {
      throw new Error(`model response ${response.status ?? "unknown"}`);
    }
    const result = validateTailorOutput(JSON.parse(response.output_text), resume, ids);
    if (result.changes.length === 0 && result.missingKeywords.length === 0) {
      // Nothing usable: don't charge for it.
      throw new Error(`no usable suggestions (dropped ${result.droppedCount})`);
    }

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
    if (finishError) console.error("[ai/tailor] ai_finish failed", finishError.message);

    return reply(200, { ok: true, result, cached: false, remaining: b.remaining ?? null });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[ai/tailor] failed, refunding", usageId, message);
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
