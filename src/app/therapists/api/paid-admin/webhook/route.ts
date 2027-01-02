import { applyBillingEvent, verifyTestWebhookSignature } from "@/lib/paidAdminCore.mjs";
import { isPaidAdminTestMode, paidAdminTestSecret } from "@/lib/paidAdminProvider.mjs";
import {
  getPaidAdminSubscription,
  getOverlayOwner,
  recordBillingEvent,
  savePaidAdminSubscription,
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
}

// Staged billing webhook for the test-stub provider. The signature is
// verified before anything is read from the body, and each event id is
// recorded exactly once: a replayed delivery returns duplicate and
// changes nothing. Outside test mode the route is closed.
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

  const recorded = await recordBillingEvent(eventId, eventType, slug);
  if (!recorded) {
    return Response.json({ received: true, duplicate: true }, { headers });
  }

  const owner = await getOverlayOwner(slug);
  const current = await getPaidAdminSubscription(slug);
  if (!owner || !current) {
    return Response.json({ received: true, applied: false }, { headers });
  }
  const result = applyBillingEvent(current, {
    id: eventId,
    type: eventType,
    periodEnd: typeof event.periodEnd === "string" ? event.periodEnd : undefined,
  });
  if (result.applied) {
    await savePaidAdminSubscription(slug, owner.owner_email, result.state);
  }
  return Response.json({ received: true, applied: result.applied }, { headers });
}
