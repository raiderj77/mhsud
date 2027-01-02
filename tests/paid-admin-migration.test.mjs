import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// Pins the staged paid-admin migration the way the associate-gate test
// pins its SQL: the separate board-verification record exists, the legacy
// receipt columns are never consulted by the eligibility function, every
// refusal reason is reachable in SQL, the billing-event primary key is the
// idempotency anchor, and the new tables are service-role only.

const migration = readFileSync(
  "supabase/migrations/20270101000000_paid_admin_staging.sql",
  "utf8",
);

test("verification lives in a separate board record, not the legacy receipt", () => {
  assert.match(migration, /create table public\.therapist_board_verifications/);
  assert.match(migration, /credential_type text not null/);
  assert.match(migration, /credential_number text not null/);
  assert.match(migration, /matched_at timestamptz not null/);
  assert.match(migration, /verifier text not null/);
  const fnStart = migration.indexOf("create or replace function public.therapist_paid_admin_eligibility");
  assert.ok(fnStart >= 0, "eligibility function is defined");
  const fn = migration.slice(fnStart);
  assert.ok(!/verification_basis|license_verified_at/.test(fn), "the gate never reads the legacy receipt columns");
});

test("every refusal reason is reachable in the SQL gate", () => {
  for (const reason of ["unauthenticated", "profile_not_found", "wrong_account", "not_board_verified", "license_expired", "license_revoked", "ok"]) {
    assert.ok(migration.includes(`'${reason}'`), reason);
  }
  assert.match(migration, /board\.basis = 'npi_only'/, "NPI-only evidence is refused in SQL");
  assert.match(migration, /upper\(btrim\(board\.credential_type\)\) = 'NPI'/);
  assert.match(migration, /lower\(profile\.owner_email\) <> lower\(btrim\(p_buyer_email\)\)/, "wrong-account refusal compares the profile owner");
  assert.match(migration, /board\.expires_at <= now\(\)/, "a passed expiry date refuses even when status says current");
});

test("billing events are idempotent by primary key", () => {
  assert.match(migration, /create table public\.therapist_billing_events \(\s+event_id text primary key/);
});

test("the subscription row carries the idempotency marker and the audit table never gates it", () => {
  assert.match(migration, /processed_event_ids text\[\] not null default '\{\}'/, "processed ids persist on the subscription row");
  assert.match(migration, /last_event_at timestamptz/, "the newest applied event time persists for out-of-order rejection");
  assert.match(migration, /Audit trail only/, "the billing events table is documented as audit only");
});

test("the new tables are locked to the service role", () => {
  for (const table of ["therapist_board_verifications", "therapist_paid_admin_terms_acceptances", "therapist_paid_admin_subscriptions", "therapist_billing_events"]) {
    assert.match(migration, new RegExp(`alter table public\\.${table} enable row level security`));
  }
  assert.match(migration, /revoke all on public\.therapist_board_verifications/);
  assert.ok(!/grant select[^;]*on public\.therapist_paid_admin_subscriptions to anon/.test(migration), "no anonymous read on subscriptions");
  assert.ok(!/create policy/.test(migration), "no public policy opens the paid-admin tables");
});

test("the migration changes nothing about claims, profiles, or facilities", () => {
  assert.ok(!/alter table public\.therapist_profiles/.test(migration));
  assert.ok(!/alter table public\.therapist_claims/.test(migration));
  assert.ok(!/facilit/.test(migration), "facility listings stay fully held and untouched");
});
