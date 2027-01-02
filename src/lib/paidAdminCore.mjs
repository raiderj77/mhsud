// Paid profile administration for claimed therapist listings: pure
// eligibility and billing-lifecycle logic, staged behind test mode.
//
// The separation this module enforces:
//   - Claiming a listing is free.
//   - License verification is free, objective, and unpaid. It is granted
//     only by a separate state-board verification record (credential type,
//     credential number, current status, source, match time, verifier).
//     The legacy claim receipt on the profile (license_verified_at and
//     verification_basis, including a manual_review basis with no license
//     number) never grants billing eligibility by itself, and an NPI is
//     not licensure.
//   - The paid service is optional profile administration only. It buys
//     no search preference, no badge, no filter eligibility, and no
//     additional patient visibility, and nothing in the public directory
//     reads this state.
//
// Every refusal is decided here and mirrored by the database function
// public.therapist_paid_admin_eligibility in
// supabase/migrations/20270101000000_paid_admin_staging.sql, so the gate
// holds server-side even if a caller skips this module.

import { createHmac, timingSafeEqual } from "node:crypto";

export const PAID_ADMIN_TERMS_VERSION = "staging-draft-2027-01-01";
export const PAID_ADMIN_MONTHLY_PRICE = "$15/mo";
export const PAID_ADMIN_ANNUAL_PRICE = "$150/yr";
export const PAID_ADMIN_SERVICE_NAME =
  "Profile administration for claimed, license-verified listings";

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function sameEmail(a, b) {
  return clean(a).toLowerCase() !== "" && clean(a).toLowerCase() === clean(b).toLowerCase();
}

// A board verification record is authoritative only when it carries the
// credential itself and a live status from a named source. A record whose
// only evidence is an NPI (basis "npi_only", or a credential type of NPI)
// is not licensure and never qualifies.
export function isAuthoritativeBoardVerification(record) {
  if (!record || typeof record !== "object") return false;
  if (clean(record.basis).toLowerCase() === "npi_only") return false;
  if (clean(record.credentialType) === "" || /^npi$/i.test(clean(record.credentialType))) return false;
  if (clean(record.credentialNumber) === "") return false;
  if (clean(record.source) === "" || clean(record.verifier) === "") return false;
  if (!record.matchedAt || Number.isNaN(Date.parse(record.matchedAt))) return false;
  return true;
}

// Decides whether a signed-in buyer may start a paid-admin checkout for a
// profile. Inputs:
//   userEmail          the authenticated session email ("" when signed out)
//   profile            { slug, ownerEmail } of the claimed profile, or null
//   boardVerification  the separate state-board record, or null
//   termsAcceptance    { termsVersion, acceptedAt } on file, or null
//   now                a Date or ISO string for the decision time
// Returns { allowed: true } or { allowed: false, reason } with one of:
//   unauthenticated, profile_not_found, wrong_account, terms_not_accepted,
//   not_board_verified, license_expired, license_revoked.
export function evaluateCheckoutEligibility({ userEmail, profile, boardVerification, termsAcceptance, now }) {
  const at = now instanceof Date ? now : new Date(now ?? Date.now());
  if (clean(userEmail) === "") return { allowed: false, reason: "unauthenticated" };
  if (!profile || clean(profile.slug) === "") return { allowed: false, reason: "profile_not_found" };
  if (!sameEmail(userEmail, profile.ownerEmail)) return { allowed: false, reason: "wrong_account" };
  if (
    !termsAcceptance ||
    termsAcceptance.termsVersion !== PAID_ADMIN_TERMS_VERSION ||
    !termsAcceptance.acceptedAt ||
    Number.isNaN(Date.parse(termsAcceptance.acceptedAt)) ||
    Date.parse(termsAcceptance.acceptedAt) > at.getTime()
  ) {
    return { allowed: false, reason: "terms_not_accepted" };
  }
  if (!isAuthoritativeBoardVerification(boardVerification)) {
    return { allowed: false, reason: "not_board_verified" };
  }
  const status = clean(boardVerification.status).toLowerCase();
  if (status === "revoked" || status === "suspended") return { allowed: false, reason: "license_revoked" };
  if (status !== "current") return { allowed: false, reason: "license_expired" };
  if (boardVerification.expiresAt && Date.parse(boardVerification.expiresAt) <= at.getTime()) {
    return { allowed: false, reason: "license_expired" };
  }
  return { allowed: true };
}

// Billing lifecycle. State is a plain object so the webhook route can load
// it from the subscription row, apply one event, and store it back. Event
// ids are the idempotency anchor: an event id that was already applied
// changes nothing.
export function createBillingState() {
  return {
    status: "none",
    entitlementActive: false,
    currentPeriodEnd: null,
    cancelAtPeriodEnd: false,
    licenseRevoked: false,
    processedEventIds: [],
  };
}

const BILLING_EVENT_TYPES = new Set([
  "checkout.completed",
  "invoice.paid",
  "subscription.canceled",
  "subscription.deleted",
  "charge.refunded",
  "license.expired",
  "license.revoked",
]);

export function applyBillingEvent(state, event) {
  const current = state && typeof state === "object" ? state : createBillingState();
  if (!event || clean(event.id) === "" || !BILLING_EVENT_TYPES.has(clean(event.type))) {
    return { state: current, applied: false, duplicate: false, ignored: true };
  }
  const processed = Array.isArray(current.processedEventIds) ? current.processedEventIds : [];
  if (processed.includes(event.id)) {
    return { state: current, applied: false, duplicate: true, ignored: false };
  }
  const next = { ...current, processedEventIds: [...processed, event.id] };
  switch (event.type) {
    case "checkout.completed":
      next.status = "active";
      next.entitlementActive = true;
      next.cancelAtPeriodEnd = false;
      if (event.periodEnd) next.currentPeriodEnd = event.periodEnd;
      break;
    case "invoice.paid":
      if (next.status === "active" || next.status === "past_due") {
        next.status = "active";
        next.entitlementActive = true;
        if (event.periodEnd) next.currentPeriodEnd = event.periodEnd;
      }
      break;
    case "subscription.canceled":
      // Cancellation stops the next renewal; the already-paid period is
      // honored, so the entitlement runs to the period end.
      if (next.status === "active") next.cancelAtPeriodEnd = true;
      break;
    case "subscription.deleted":
      next.status = "ended";
      next.entitlementActive = false;
      next.cancelAtPeriodEnd = false;
      break;
    case "charge.refunded":
      next.status = "refunded";
      next.entitlementActive = false;
      break;
    case "license.expired":
    case "license.revoked":
      // A license that lapses or is revoked ends the paid entitlement and
      // blocks any new checkout until a fresh current board record exists.
      next.status = "revoked";
      next.entitlementActive = false;
      next.licenseRevoked = true;
      break;
  }
  return { state: next, applied: true, duplicate: false, ignored: false };
}

export function deriveEntitlement(state, now) {
  if (!state || state.entitlementActive !== true) return false;
  if (state.status !== "active") return false;
  const at = now instanceof Date ? now : new Date(now ?? Date.now());
  if (state.currentPeriodEnd && Date.parse(state.currentPeriodEnd) <= at.getTime()) return false;
  return true;
}

// Test-mode webhook signature: the stub processor signs
// "<timestamp>.<payload>" with HMAC-SHA256 and sends
// "t=<unix seconds>,v1=<hex>". Verification is timing-safe and rejects
// timestamps more than five minutes from the decision time.
export function signTestWebhook(payload, secret, timestampSeconds) {
  const signed = `${timestampSeconds}.${payload}`;
  const v1 = createHmac("sha256", secret).update(signed).digest("hex");
  return `t=${timestampSeconds},v1=${v1}`;
}

export function verifyTestWebhookSignature(payload, header, secret, now) {
  if (typeof payload !== "string" || typeof header !== "string" || clean(secret) === "") return false;
  const parts = Object.fromEntries(
    header.split(",").map(part => {
      const idx = part.indexOf("=");
      return idx < 0 ? [part.trim(), ""] : [part.slice(0, idx).trim(), part.slice(idx + 1).trim()];
    }),
  );
  const timestamp = Number(parts.t);
  const v1 = clean(parts.v1);
  if (!Number.isFinite(timestamp) || !/^[0-9a-f]{64}$/.test(v1)) return false;
  const at = now instanceof Date ? now : new Date(now ?? Date.now());
  if (Math.abs(at.getTime() / 1000 - timestamp) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest();
  const given = Buffer.from(v1, "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}
