import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  buildDriftReport,
  processBillingEvent,
} from "../src/lib/paidAdminCore.mjs";

const read = relative => readFile(new URL(`../${relative}`, import.meta.url), "utf8");

// WB-29 route-level coverage: processBillingEvent is the exact
// orchestration the webhook route runs, exercised here against an
// in-memory fictional store with the same contract as the Supabase
// helpers (load returns the row's state or null, save throws on
// failure, audit returns a boolean). The subscription row is the
// idempotency source of truth: state and processed ids persist in one
// save, so a transition is never recorded without being applied.

const SLUG = "jane-doe-lmft";
const T0 = "2027-01-01T12:00:00.000Z";

function makeStore() {
  const store = {
    row: null,
    audit: [],
    failNextSave: false,
    failLoads: false,
    async loadState() {
      if (store.failLoads) throw new Error("read_failed");
      return store.row ? structuredClone(store.row) : null;
    },
    async saveState(slug, state) {
      if (store.failNextSave) {
        store.failNextSave = false;
        throw new Error("write_failed");
      }
      store.row = { slug, ...structuredClone(state) };
    },
    async recordAudit(event, applied) {
      store.audit.push({ id: event.id, applied });
      return true;
    },
  };
  return store;
}

const checkout = (id, occurredAt = T0) => ({
  id, type: "checkout.completed", profileSlug: SLUG,
  periodEnd: "2027-01-31T12:00:00.000Z", occurredAt,
});

test("the first event activates and persists state in one save", async () => {
  const store = makeStore();
  const result = await processBillingEvent(store, checkout("evt_1"));
  assert.equal(result.outcome, "applied");
  assert.equal(result.auditRecorded, true);
  assert.equal(store.row.status, "active");
  assert.equal(store.row.entitlementActive, true);
  assert.deepEqual(store.row.processedEventIds, ["evt_1"]);
  assert.equal(store.row.currentPeriodEnd, "2027-01-31T12:00:00.000Z");
  assert.deepEqual(store.audit, [{ id: "evt_1", applied: true }]);
});

test("a replayed event is a duplicate and mutates nothing", async () => {
  const store = makeStore();
  await processBillingEvent(store, checkout("evt_1"));
  const before = structuredClone(store.row);
  const replay = await processBillingEvent(store, checkout("evt_1"));
  assert.equal(replay.outcome, "duplicate");
  assert.deepEqual(store.row, before);
  assert.equal(store.audit.length, 1, "a duplicate writes no second audit row");
});

test("renewal, cancel, refund, and license events persist through the store", async () => {
  const store = makeStore();
  await processBillingEvent(store, checkout("evt_1"));
  const renewal = await processBillingEvent(store, {
    id: "evt_2", type: "invoice.paid", profileSlug: SLUG,
    periodEnd: "2027-02-28T12:00:00.000Z", occurredAt: "2027-01-31T12:00:00.000Z",
  });
  assert.equal(renewal.outcome, "applied");
  assert.equal(store.row.currentPeriodEnd, "2027-02-28T12:00:00.000Z");
  await processBillingEvent(store, {
    id: "evt_3", type: "subscription.canceled", profileSlug: SLUG, occurredAt: "2027-02-10T12:00:00.000Z",
  });
  assert.equal(store.row.cancelAtPeriodEnd, true);
  assert.equal(store.row.entitlementActive, true, "cancellation honors the paid period");
  await processBillingEvent(store, {
    id: "evt_4", type: "license.revoked", profileSlug: SLUG, occurredAt: "2027-02-11T12:00:00.000Z",
  });
  assert.equal(store.row.status, "revoked");
  assert.equal(store.row.entitlementActive, false);
  assert.deepEqual(store.row.processedEventIds, ["evt_1", "evt_2", "evt_3", "evt_4"]);
});

test("a save failure persists nothing and the redelivery applies cleanly", async () => {
  const store = makeStore();
  store.failNextSave = true;
  await assert.rejects(() => processBillingEvent(store, checkout("evt_1")), /write_failed/);
  assert.equal(store.row, null, "no state and no applied marker were persisted");
  assert.equal(store.audit.length, 0);
  const retry = await processBillingEvent(store, checkout("evt_1"));
  assert.equal(retry.outcome, "applied");
  assert.equal(store.row.status, "active");
  assert.deepEqual(store.row.processedEventIds, ["evt_1"], "the event applied exactly once");
});

test("a load failure propagates instead of being reported as a duplicate", async () => {
  const store = makeStore();
  await processBillingEvent(store, checkout("evt_1"));
  store.failLoads = true;
  await assert.rejects(() => processBillingEvent(store, checkout("evt_1")), /read_failed/);
});

test("concurrent duplicates settle to one application", async () => {
  const store = makeStore();
  // Both deliveries load before either saves (the race window). The
  // second save writes the same resulting state, so the net persisted
  // effect is one application, and any later delivery is a duplicate.
  const [a, b] = await Promise.all([
    processBillingEvent(store, checkout("evt_1")),
    processBillingEvent(store, checkout("evt_1")),
  ]);
  assert.deepEqual([a.outcome, b.outcome].sort(), ["applied", "applied"]);
  assert.deepEqual(store.row.processedEventIds, ["evt_1"]);
  assert.equal(store.row.status, "active");
  const third = await processBillingEvent(store, checkout("evt_1"));
  assert.equal(third.outcome, "duplicate");
});

test("an out-of-order stale event is recorded but does not resurrect an ended subscription", async () => {
  const store = makeStore();
  await processBillingEvent(store, checkout("evt_1", "2027-01-01T12:00:00.000Z"));
  await processBillingEvent(store, {
    id: "evt_2", type: "subscription.deleted", profileSlug: SLUG, occurredAt: "2027-01-05T12:00:00.000Z",
  });
  assert.equal(store.row.status, "ended");
  const stale = await processBillingEvent(store, checkout("evt_3", "2027-01-02T12:00:00.000Z"));
  assert.equal(stale.outcome, "stale");
  assert.equal(store.row.status, "ended", "the stale checkout did not resurrect the subscription");
  assert.ok(store.row.processedEventIds.includes("evt_3"), "the stale event is still marked processed");
  const replay = await processBillingEvent(store, checkout("evt_3", "2027-01-02T12:00:00.000Z"));
  assert.equal(replay.outcome, "duplicate");
});

test("an audit failure is reported, never hidden, and does not undo the applied state", async () => {
  const store = makeStore();
  store.recordAudit = async () => false;
  const result = await processBillingEvent(store, checkout("evt_1"));
  assert.equal(result.outcome, "applied");
  assert.equal(result.auditRecorded, false);
  assert.equal(store.row.status, "active");
});

test("the webhook route runs the orchestrator and fails retryably on store errors", async () => {
  const route = await read("src/app/therapists/api/paid-admin/webhook/route.ts");
  assert.match(route, /processBillingEvent\(store, \{/);
  assert.match(route, /status: 500/);
  assert.match(route, /retryable: true/);
  assert.doesNotMatch(route, /recordBillingEvent\(eventId, eventType, slug\);\s*\n\s*if \(!recorded\)/, "the audit write no longer gates processing");
  const server = await read("src/lib/professionalServer.ts");
  assert.match(server, /processed_event_ids/, "the subscription row carries the processed ids");
  assert.doesNotMatch(server, /from\("therapist_billing_events"\)\.select\("event_id"\)/, "state no longer derives processed ids from the audit table");
});

test("the drift report is private and pure: inputs untouched, no public field written", () => {
  const profile = {
    slug: SLUG,
    registryLicenseNumbers: ["123456"],
    insurances: ["Aetna"],
  };
  const board = {
    credentialType: "LMFT",
    credentialNumber: "999999",
    status: "current",
    expiresAt: "2027-02-15T12:00:00.000Z",
    source: "state-board",
    verifier: "board-match",
    matchedAt: T0,
  };
  const profileBefore = structuredClone(profile);
  const boardBefore = structuredClone(board);
  const report = buildDriftReport({ profile, boardVerification: board, now: new Date(T0) });
  assert.equal(report.profileSlug, SLUG);
  assert.ok(report.items.some(item => item.kind === "board_number_not_on_listing"));
  assert.ok(report.items.some(item => item.kind === "license_expiring"));
  assert.deepEqual(profile, profileBefore, "the report does not edit the listing");
  assert.deepEqual(board, boardBefore, "the report does not edit the board record");
});
