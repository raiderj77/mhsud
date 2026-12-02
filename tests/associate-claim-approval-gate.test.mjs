import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// Dottie HALT, Ledger Handoffs row 98: an older pending claim on an
// associate listing must not be approvable without proof of full
// licensure. The enforcement lives in the database function
// decide_therapist_claim (migration 20261130000000), which the pure-JS
// gate tests cannot reach. These tests pin the SQL gate itself: the
// proof check exists, it rejects empty proof and associate registration
// numbers, and it runs before any profile is created or any status is
// decided. The behavior was also proven live on 2026-12-01: a synthetic
// older pending claim (created 2026-11-28, gate flag set, no proof)
// returned licensure_proof_required on approval attempts with no proof
// and with an ASW registration as proof, and stayed pending.

const migration = readFileSync(
  "supabase/migrations/20261130000000_associate_claim_gate.sql",
  "utf8",
);
const fnStart = migration.indexOf(
  "create or replace function public.decide_therapist_claim",
);
assert.ok(fnStart >= 0, "gate migration defines decide_therapist_claim");
const fn = migration.slice(fnStart);

test("approval gate checks the licensure proof flag", () => {
  assert.match(fn, /claim\.requires_licensure_proof/);
  assert.match(fn, /return 'licensure_proof_required'/);
});

test("approval gate rejects empty proof and associate registrations", () => {
  assert.match(fn, /claim\.licensure_proof_number = ''/);
  assert.match(fn, /\(ASW\|AMFT\|APCC\|ACSW\)\[0-9\]\*\$/);
  assert.match(fn, /\(INTERN\|TRAINEE\|ASSOCIATE\)/);
});

test("the proof gate runs before any profile insert or status update", () => {
  const gateAt = fn.indexOf("return 'licensure_proof_required'");
  const insertAt = fn.indexOf("insert into public.therapist_profiles");
  const updateAt = fn.indexOf("update public.therapist_claims");
  assert.ok(gateAt >= 0 && insertAt >= 0 && updateAt >= 0);
  assert.ok(gateAt < insertAt, "gate must precede profile creation");
  assert.ok(gateAt < updateAt, "gate must precede the status update");
});

test("the gate columns default safely for claims that predate them", () => {
  assert.match(
    migration,
    /add column requires_licensure_proof boolean not null default false/,
  );
  assert.match(
    migration,
    /add column licensure_proof_number text not null default ''/,
  );
});
