import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

interface WebhookPayload {
  idempotencyKey?: string;
  providerReference?: string;
  status?: "successful" | "failed" | "refunded" | "disputed";
}

const WEBHOOK_SECRET = process.env.PAYMENTS_WEBHOOK_SECRET;

function hasValidSecret(request: Request): boolean {
  if (!WEBHOOK_SECRET) return false;
  const provided = request.headers.get("x-webhook-secret");
  if (!provided) return false;

  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(WEBHOOK_SECRET);
  return (
    providedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(providedBuffer, expectedBuffer)
  );
}

/**
 * Backend payment confirmation webhook.
 * Screenshots are never accepted as sole evidence of payment (Master Doc Part 7.4).
 *
 * Security:
 * - Requires `PAYMENTS_WEBHOOK_SECRET` and a matching `x-webhook-secret` header.
 * - Uses the service-role client so the update can pass RLS; the anon-key client
 *   would silently affect zero rows because payment_transactions only has SELECT
 *   policies.
 * - Without Supabase credentials the route stays in explicit sandbox mode.
 */
export async function POST(request: Request) {
  if (!WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: "Payment webhook is not configured" },
      { status: 503 }
    );
  }

  if (!hasValidSecret(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: WebhookPayload;
  try {
    body = (await request.json()) as WebhookPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  if (!body.idempotencyKey || !body.status) {
    return NextResponse.json(
      { error: "idempotencyKey and status are required" },
      { status: 400 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({
      received: true,
      mode: "sandbox",
      idempotencyKey: body.idempotencyKey,
      status: body.status,
    });
  }

  const { data, error } = await admin
    .from("payment_transactions")
    .update({
      status: body.status,
      provider_reference: body.providerReference ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("idempotency_key", body.idempotencyKey)
    .select("id");

  if (error) {
    return NextResponse.json(
      { error: "Failed to reconcile payment transaction" },
      { status: 500 }
    );
  }

  if (!data || data.length === 0) {
    return NextResponse.json(
      { error: "Unknown idempotency key" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    received: true,
    reconciled: true,
    idempotencyKey: body.idempotencyKey,
    status: body.status,
  });
}
