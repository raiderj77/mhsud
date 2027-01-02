import { processBillingEvent, verifyTestWebhookSignature } from "@/lib/paidAdminCore.mjs";
import { isPaidAdminTestMode, paidAdminTestSecret } from "@/lib/paidAdminProvider.mjs";
import {
  getPaidAdminSubscription,
  getOverlayOwner,
  recordBillingEvent,
  savePaidAdminSubscription,
  type PaidAdminSubscriptionRow,
} from "@/lib/professionalServer";

const headers = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
};

interface BillingEventPayload {
  id?: unknown;
  type?: unknown;
  slug?: unknown;
  periodEnd?: unknown;
  occurredAt?: unknown;
  created?: unknown;
}

// Staged billing webhook for the test-stub provider. The signature is
// verified before anything is read from the body. Processing runs
// through processBillingEvent: the subscription row carries the state
// and the processed event ids, so a transition and its applied marker
// persist in one save, a replay is a duplicate that changes nothing,
// and a database failure answers 500 so the delivery is retried instead
// of being reported as received. Outside test mode the route is closed.
export async function POST(request: Request) {
  if (!isPaidAdminTestMode()) {
    return Response.json({ error: "checkout_unavailable" }, { status: 503, headers });
  }
  const payload = await request.text();
  const signature = request.headers.get("x-paid-admin-signature") ?? "";
  if (!verifyTestWebhookSignature(payload, signature, paidAdminTestSecret(), new Date())) {
    return Response.json({ error: "invalid_signature" }, { status: 400, headers });
  }
  const event = JSON.parse(payload) as BillingEventPayload;
  const eventId = typeof event?.id === "string" ? event.id : "";
  const eventType = typeof event?.type === "string" ? event.type : "";
  const slug = typeof event?.slug === "string" ? event.slug : "";
  if (!eventId || !eventType || !slug) {
    return Response.json({ error: "A billing event id, type, and listing are required." }, { status: 400, headers });
  }
  const occurredAt = typeof event.occurredAt === "string"
    ? event.occurredAt
    : typeof event.created === "number" && Number.isFinite(event.created)
      ? new Date(event.created * 1000).toISOString()
      : undefined;

  const owner = await getOverlayOwner(slug);
  if (!owner) {
    return Response.json({ received: true, applied: false, reason: "profile_not_found" }, { headers });
  }

  const store = {
    loadState: async (profileSlug: string) => {
      const row = await getPaidAdminSubscription(profileSlug);
      if (row === null) throw new Error("subscription_read_failed");
      return row;
    },
    saveState: async (profileSlug: string, state: PaidAdminSubscriptionRow) => {
      const saved = await savePaidAdminSubscription(profileSlug, owner.owner_email, state);
      if (saved !== true) throw new Error("subscription_write_failed");
    },
    recordAudit: async (billingEvent: { id: string; type: string }) =>
      (await recordBillingEvent(billingEvent.id, billingEvent.type, slug)) === true,
  };

  try {
    const result = await processBillingEvent(store, {
      id: eventId,
      type: eventType,
      profileSlug: slug,
      periodEnd: typeof event.periodEnd === "string" ? event.periodEnd : undefined,
      occurredAt,
    });
    if (result.outcome === "duplicate") {
      return Response.json({ received: true, duplicate: true }, { headers });
    }
    return Response.json(
      { received: true, applied: result.outcome === "applied", outcome: result.outcome, auditRecorded: result.auditRecorded },
      { headers },
    );
  } catch {
    return Response.json({ error: "processing_failed", retryable: true }, { status: 500, headers });
  }
}
