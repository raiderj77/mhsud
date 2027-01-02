import assert from "node:assert/strict";
import test from "node:test";

import {
  PAID_ADMIN_TERMS_VERSION,
  evaluateCheckoutEligibility,
  isAuthoritativeBoardVerification,
} from "../src/lib/paidAdminCore.mjs";

// Staged paid-admin readiness: the checkout gate must refuse, server-side,
// every ineligible purchase and allow exactly one shape of eligible one.
// All providers and records here are fictional.

const NOW = new Date("2027-01-01T12:00:00Z");

const profile = { slug: "jane-doe-lmft", ownerEmail: "jane@example.com" };
const board = {
  credentialType: "LMFT",
  credentialNumber: "131126",
  basis: "state_board_match",
  status: "current",
  source: "California Board of Behavioral Sciences",
  matchedAt: "2026-12-30T09:00:00Z",
  expiresAt: "2028-02-29T00:00:00Z",
  verifier: "board-lookup-service",
};
const terms = { termsVersion: PAID_ADMIN_TERMS_VERSION, acceptedAt: "2026-12-31T10:00:00Z" };
const base = { userEmail: "jane@example.com", profile, boardVerification: board, termsAcceptance: terms, now: NOW };

test("the one eligible shape is allowed", () => {
  assert.deepEqual(evaluateCheckoutEligibility(base), { allowed: true });
});

test("signed-out buyers are refused as unauthenticated", () => {
  assert.deepEqual(evaluateCheckoutEligibility({ ...base, userEmail: "" }), { allowed: false, reason: "unauthenticated" });
  assert.deepEqual(evaluateCheckoutEligibility({ ...base, userEmail: null }), { allowed: false, reason: "unauthenticated" });
});

test("an unknown profile is refused", () => {
  assert.deepEqual(evaluateCheckoutEligibility({ ...base, profile: null }), { allowed: false, reason: "profile_not_found" });
});

test("a purchase from the wrong account is refused", () => {
  assert.deepEqual(
    evaluateCheckoutEligibility({ ...base, userEmail: "someone-else@example.com" }),
    { allowed: false, reason: "wrong_account" },
  );
});

test("checkout without written terms acceptance on file is refused", () => {
  assert.deepEqual(evaluateCheckoutEligibility({ ...base, termsAcceptance: null }), { allowed: false, reason: "terms_not_accepted" });
  assert.deepEqual(
    evaluateCheckoutEligibility({ ...base, termsAcceptance: { termsVersion: "older-draft", acceptedAt: "2026-12-31T10:00:00Z" } }),
    { allowed: false, reason: "terms_not_accepted" },
  );
  assert.deepEqual(
    evaluateCheckoutEligibility({ ...base, termsAcceptance: { termsVersion: PAID_ADMIN_TERMS_VERSION, acceptedAt: "2027-01-02T10:00:00Z" } }),
    { allowed: false, reason: "terms_not_accepted" },
    "an acceptance dated after the checkout attempt does not count",
  );
});

test("a legacy manual-review receipt alone never qualifies", () => {
  // The production flaw this build answers: the legacy receipt stamps
  // license_verified_at even when verification_basis is manual_review and
  // no license number exists. With no separate board record, checkout is
  // refused no matter what the legacy receipt says.
  const legacyProfile = {
    ...profile,
    license_verified_at: "2026-12-15T00:00:00Z",
    verification_basis: "manual_review",
  };
  assert.deepEqual(
    evaluateCheckoutEligibility({ ...base, profile: legacyProfile, boardVerification: null }),
    { allowed: false, reason: "not_board_verified" },
  );
  const proofProfile = { ...profile, license_verified_at: "2026-12-15T00:00:00Z", verification_basis: "licensure_proof" };
  assert.deepEqual(
    evaluateCheckoutEligibility({ ...base, profile: proofProfile, boardVerification: null }),
    { allowed: false, reason: "not_board_verified" },
    "even a licensure_proof legacy receipt is not the separate board record",
  );
});

test("submitted-only and NPI-only evidence is refused", () => {
  assert.deepEqual(
    evaluateCheckoutEligibility({ ...base, boardVerification: { ...board, basis: "npi_only", credentialType: "NPI", credentialNumber: "1234567890" } }),
    { allowed: false, reason: "not_board_verified" },
  );
  assert.deepEqual(
    evaluateCheckoutEligibility({ ...base, boardVerification: { ...board, credentialNumber: "" } }),
    { allowed: false, reason: "not_board_verified" },
  );
  assert.deepEqual(
    evaluateCheckoutEligibility({ ...base, boardVerification: { ...board, source: "" } }),
    { allowed: false, reason: "not_board_verified" },
  );
});

test("expired and revoked licenses are refused with their own reasons", () => {
  assert.deepEqual(
    evaluateCheckoutEligibility({ ...base, boardVerification: { ...board, status: "expired" } }),
    { allowed: false, reason: "license_expired" },
  );
  assert.deepEqual(
    evaluateCheckoutEligibility({ ...base, boardVerification: { ...board, expiresAt: "2026-12-01T00:00:00Z" } }),
    { allowed: false, reason: "license_expired" },
    "a current status whose expiry date has passed is expired",
  );
  assert.deepEqual(
    evaluateCheckoutEligibility({ ...base, boardVerification: { ...board, status: "revoked" } }),
    { allowed: false, reason: "license_revoked" },
  );
});

test("the board-record authority check requires every field", () => {
  assert.equal(isAuthoritativeBoardVerification(board), true);
  assert.equal(isAuthoritativeBoardVerification(null), false);
  assert.equal(isAuthoritativeBoardVerification({ ...board, verifier: "" }), false);
  assert.equal(isAuthoritativeBoardVerification({ ...board, matchedAt: "not-a-date" }), false);
});
