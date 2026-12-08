import { Webhook, WebhookVerificationError } from "standardwebhooks";
import { planForProductId } from "@/lib/billing/dodo";
import { createAdminClient } from "@/lib/supabase/admin";

// Dodo Payments webhook endpoint (Standard Webhooks signatures).
//
// Contract with Dodo: 2xx = handled (or deliberately ignored), anything else
// = Dodo retries. So we return 5xx for our own failures (misconfig, DB down)
// and 401 only for signatures that don't verify.
//
// All state changes happen inside billing_apply_event() in one transaction,
// keyed by webhook-id, so retries and duplicates are harmless.

const HANDLED = new Set([
  "payment.succeeded",
  "payment.failed",
  "refund.succeeded",
  "subscription.active",
  "subscription.renewed",
  "subscription.updated",
  "subscription.plan_changed",
  "subscription.on_hold",
  "subscription.past_due",
  "subscription.paused",
  "subscription.unpaused",
  "subscription.cancelled",
  "subscription.failed",
  "subscription.expired",
]);

type DodoEvent = {
  type: string;
  timestamp: string;
  data: Record<string, unknown> & {
    product_id?: string;
    product_cart?: { product_id?: string }[] | null;
  };
};

function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status });
}

export async function POST(request: Request) {
  const secret = process.env.DODO_PAYMENTS_WEBHOOK_KEY?.trim();
  if (!secret) {
    console.error("[dodo-webhook] DODO_PAYMENTS_WEBHOOK_KEY is not set");
    return json(500, { error: "server_misconfigured" });
  }

  // Verify against the exact raw body: parsing first would change it.
  const body = await request.text();
  const webhookId = request.headers.get("webhook-id") ?? "";
  const headers = {
    "webhook-id": webhookId,
    "webhook-timestamp": request.headers.get("webhook-timestamp") ?? "",
    "webhook-signature": request.headers.get("webhook-signature") ?? "",
  };

  let event: DodoEvent;
  try {
    // Also rejects timestamps more than 5 minutes off (replay protection).
    new Webhook(secret).verify(body, headers);
    event = JSON.parse(body) as DodoEvent;
  } catch (err) {
    if (err instanceof WebhookVerificationError) {
      return json(401, { error: "invalid_signature" });
    }
    console.error("[dodo-webhook] could not read payload", err);
    return json(400, { error: "invalid_payload" });
  }

  if (!webhookId || !event?.type || !event.data) {
    return json(400, { error: "invalid_payload" });
  }
  if (!HANDLED.has(event.type)) {
    return json(200, { result: "ignored", type: event.type });
  }

  const productId =
    event.data.product_id ?? event.data.product_cart?.[0]?.product_id ?? null;
  const plan = event.type.startsWith("refund.") ? null : planForProductId(productId);

  let admin;
  try {
    admin = createAdminClient();
  } catch (err) {
    console.error("[dodo-webhook]", err);
    return json(500, { error: "server_misconfigured" });
  }

  const occurredAt = event.timestamp && !Number.isNaN(Date.parse(event.timestamp))
    ? event.timestamp
    : new Date().toISOString();

  const { data: result, error } = await admin.rpc("billing_apply_event", {
    p_webhook_id: webhookId,
    p_type: event.type,
    p_occurred_at: occurredAt,
    // Null for refunds and for products we don't sell (recorded, no access).
    p_plan: plan as string,
    p_data: event.data as never,
  });

  if (error) {
    console.error("[dodo-webhook] apply failed", event.type, webhookId, error.message);
    return json(500, { error: "apply_failed" });
  }

  if (typeof result === "string" && result.endsWith("unassigned")) {
    // Paid, but we couldn't tell which user. Needs a human: check the
    // payment's metadata/customer in the Dodo dashboard.
    console.error("[dodo-webhook] UNASSIGNED", event.type, webhookId, productId);
  } else if (!plan && productId && !event.type.startsWith("refund.")) {
    console.warn("[dodo-webhook] unknown product", productId, "- check DODO_PRODUCT_* env vars");
  }

  // Keep a per-event outcome for debugging "I paid but have no access".
  await admin
    .from("billing_webhook_events")
    .update({ result: String(result) })
    .eq("webhook_id", webhookId);

  return json(200, { result });
}
