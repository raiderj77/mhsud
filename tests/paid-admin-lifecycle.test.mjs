import assert from "node:assert/strict";
import test from "node:test";

import {
  applyBillingEvent,
  createBillingState,
  deriveEntitlement,
  signTestWebhook,
  verifyTestWebhookSignature,
} from "../src/lib/paidAdminCore.mjs";
import {
  createTestCheckoutSession,
  isPaidAdminTestMode,
} from "../src/lib/paidAdminProvider.mjs";

// Staged paid-admin lifecycle, exercised entirely against the fictional
// test-stub provider. No real processor, account, or charge exists here.

const T0 = new Date("2027-01-01T12:00:00Z");
const PERIOD_END = "2027-01-31T12:00:00Z";
const NEXT_PERIOD_END = "2027-02-28T12:00:00Z";

function activatedState() {
  const { state, applied } = applyBillingEvent(createBillingState(), {
    id: "evt_checkout_1",
    type: "checkout.completed",
    periodEnd: PERIOD_END,
  });
  assert.equal(applied, true);
  return state;
}

test("test mode is off unless explicitly configured", () => {
  assert.equal(isPaidAdminTestMode({}), false);
  assert.equal(isPaidAdminTestMode({ PAID_ADMIN_MODE: "live", PAID_ADMIN_TEST_SECRET: "x" }), false);
  assert.equal(isPaidAdminTestMode({ PAID_ADMIN_MODE: "test" }), false);
  assert.equal(isPaidAdminTestMode({ PAID_ADMIN_MODE: "test", PAID_ADMIN_TEST_SECRET: "test-secret" }), true);
});

test("the stub checkout session is fictional and stays on this site", () => {
  const session = createTestCheckoutSession({ slug: "jane-doe-lmft", plan: "monthly", reference: "ABC123" });
  assert.equal(session.provider, "test-stub");
  assert.equal(session.mode, "test");
  assert.equal(session.amount, "$15/mo");
  assert.ok(session.url.startsWith("/therapists/pricing"));
  assert.ok(!/^https?:\/\//.test(session.url), "no external checkout URL exists in test mode");
});

test("checkout completion activates the entitlement for the paid period", () => {
  const state = activatedState();
  assert.equal(state.status, "active");
  assert.equal(deriveEntitlement(state, T0), true);
  assert.equal(deriveEntitlement(state, new Date("2027-02-01T12:00:00Z")), false, "entitlement ends at the period end");
});

test("a renewal payment extends the entitlement", () => {
  const { state } = applyBillingEvent(activatedState(), { id: "evt_invoice_1", type: "invoice.paid", periodEnd: NEXT_PERIOD_END });
  assert.equal(deriveEntitlement(state, new Date("2027-02-15T12:00:00Z")), true);
  assert.equal(state.currentPeriodEnd, NEXT_PERIOD_END);
});

test("cancellation stops renewal but honors the paid period", () => {
  const { state } = applyBillingEvent(activatedState(), { id: "evt_cancel_1", type: "subscription.canceled" });
  assert.equal(state.cancelAtPeriodEnd, true);
  assert.equal(deriveEntitlement(state, T0), true, "the paid period is still honored");
  assert.equal(deriveEntitlement(state, new Date("2027-02-01T12:00:00Z")), false, "and it does not renew past it");
});

test("subscription deletion ends the entitlement at once", () => {
  const { state } = applyBillingEvent(activatedState(), { id: "evt_delete_1", type: "subscription.deleted" });
  assert.equal(deriveEntitlement(state, T0), false);
});

test("a refund revokes the entitlement", () => {
  const { state } = applyBillingEvent(activatedState(), { id: "evt_refund_1", type: "charge.refunded" });
  assert.equal(state.status, "refunded");
  assert.equal(deriveEntitlement(state, T0), false);
});

test("an expired or revoked license revokes the entitlement and blocks renewal", () => {
  for (const type of ["license.expired", "license.revoked"]) {
    const { state } = applyBillingEvent(activatedState(), { id: `evt_${type}`, type });
    assert.equal(state.status, "revoked");
    assert.equal(state.licenseRevoked, true);
    assert.equal(deriveEntitlement(state, T0), false);
    const renewed = applyBillingEvent(state, { id: `evt_renew_after_${type}`, type: "invoice.paid", periodEnd: NEXT_PERIOD_END });
    assert.equal(deriveEntitlement(renewed.state, T0), false, "a later payment event does not resurrect a revoked entitlement");
  }
});

test("webhook handling is idempotent: a replayed event changes nothing twice", () => {
  const first = applyBillingEvent(createBillingState(), { id: "evt_checkout_1", type: "checkout.completed", periodEnd: PERIOD_END });
  const replay = applyBillingEvent(first.state, { id: "evt_checkout_1", type: "checkout.completed", periodEnd: NEXT_PERIOD_END });
  assert.equal(replay.applied, false);
  assert.equal(replay.duplicate, true);
  assert.deepEqual(replay.state, first.state);
  assert.equal(replay.state.currentPeriodEnd, PERIOD_END, "the replay did not extend the period");
});

test("unknown or malformed events are ignored, never applied", () => {
  const start = createBillingState();
  for (const event of [null, {}, { id: "", type: "checkout.completed" }, { id: "evt_x", type: "payment.unknown" }]) {
    const result = applyBillingEvent(start, event);
    assert.equal(result.applied, false);
    assert.deepEqual(result.state, start);
  }
});

test("test webhook signatures verify and reject tampering", () => {
  const secret = "test-secret";
  const payload = JSON.stringify({ id: "evt_checkout_1", type: "checkout.completed" });
  const timestamp = Math.floor(T0.getTime() / 1000);
  const header = signTestWebhook(payload, secret, timestamp);
  assert.equal(verifyTestWebhookSignature(payload, header, secret, T0), true);
  assert.equal(verifyTestWebhookSignature(`${payload} `, header, secret, T0), false, "a changed payload fails");
  assert.equal(verifyTestWebhookSignature(payload, header, "wrong-secret", T0), false);
  assert.equal(verifyTestWebhookSignature(payload, header, secret, new Date(T0.getTime() + 10 * 60 * 1000)), false, "a stale timestamp fails");
  assert.equal(verifyTestWebhookSignature(payload, "t=1,v1=zz", secret, T0), false);
});
