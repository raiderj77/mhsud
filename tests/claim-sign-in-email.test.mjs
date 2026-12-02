import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  CLAIM_EMAIL_BURST_WINDOW_MS,
  isClaimEmailBurst,
  triggerClaimSignInEmail,
} from "../src/lib/claimSignInEmail.mjs";

const now = Date.parse("2026-12-01T22:20:00.000Z");
const minutesAgo = minutes => new Date(now - minutes * 60 * 1000).toISOString();

test("burst: a pending claim for the same listing moments earlier is a duplicate", () => {
  const recent = [
    { slug: "roger-davis-1497151401", status: "pending", created_at: minutesAgo(2) },
  ];
  assert.equal(isClaimEmailBurst(recent, "roger-davis-1497151401", now), true);
});

test("burst: older, decided, other-listing, or malformed claims are not duplicates", () => {
  assert.equal(
    isClaimEmailBurst(
      [{ slug: "a-1", status: "pending", created_at: minutesAgo(11) }],
      "a-1",
      now,
    ),
    false,
  );
  assert.equal(
    isClaimEmailBurst(
      [{
        slug: "a-1",
        status: "pending",
        created_at: new Date(now - CLAIM_EMAIL_BURST_WINDOW_MS).toISOString(),
      }],
      "a-1",
      now,
    ),
    false,
  );
  assert.equal(
    isClaimEmailBurst(
      [{ slug: "a-1", status: "approved", created_at: minutesAgo(1) }],
      "a-1",
      now,
    ),
    false,
  );
  assert.equal(
    isClaimEmailBurst(
      [{ slug: "a-1", status: "rejected", created_at: minutesAgo(1) }],
      "a-1",
      now,
    ),
    false,
  );
  assert.equal(
    isClaimEmailBurst(
      [{ slug: "b-2", status: "pending", created_at: minutesAgo(1) }],
      "a-1",
      now,
    ),
    false,
  );
  assert.equal(
    isClaimEmailBurst([{ slug: "a-1", status: "pending", created_at: "junk" }], "a-1", now),
    false,
  );
  assert.equal(isClaimEmailBurst([], "a-1", now), false);
  assert.equal(isClaimEmailBurst(null, "a-1", now), false);
});

test("send: a successful claim triggers exactly one send, to the claimant", async () => {
  const calls = [];
  const outcome = await triggerClaimSignInEmail({
    inserted: true,
    duplicate: false,
    send: async () => {
      calls.push("claimant@example.com");
      return true;
    },
  });
  assert.equal(outcome, "sent");
  assert.deepEqual(calls, ["claimant@example.com"]);
});

test("send: an OTP failure leaves the claim successful", async () => {
  assert.equal(
    await triggerClaimSignInEmail({
      inserted: true,
      duplicate: false,
      send: async () => false,
    }),
    "failed",
  );
  assert.equal(
    await triggerClaimSignInEmail({
      inserted: true,
      duplicate: false,
      send: async () => {
        throw new Error("over_email_send_rate_limit");
      },
    }),
    "failed",
  );
});

test("send: no email when the insert failed or the submission is a duplicate burst", async () => {
  let calls = 0;
  const send = async () => {
    calls += 1;
    return true;
  };
  assert.equal(
    await triggerClaimSignInEmail({ inserted: false, duplicate: false, send }),
    "skipped",
  );
  assert.equal(
    await triggerClaimSignInEmail({ inserted: true, duplicate: true, send }),
    "duplicate",
  );
  assert.equal(calls, 0);
});

test("claim route triggers the email after the insert, addressed to the claimant", () => {
  const route = readFileSync("src/app/therapists/api/claim/route.ts", "utf8");
  assert.match(route, /getClaimsByEmail\(claim\.workEmail\.toLowerCase\(\)\)/);
  assert.match(route, /isClaimEmailBurst\(recentClaims, claim\.slug\)/);
  assert.match(route, /sendSignInLinkEmail\(claim\.workEmail\.toLowerCase\(\)\)/);
  const insertAt = route.indexOf("await insertClaim(");
  const triggerAt = route.indexOf("triggerClaimSignInEmail(");
  assert.ok(insertAt > -1 && triggerAt > insertAt);
});

test("the claim send uses the sign-in route's exact redirect and sender mechanics", () => {
  const server = readFileSync("src/lib/professionalServer.ts", "utf8");
  assert.match(server, /export async function sendSignInLinkEmail/);
  assert.match(server, /signInWithOtp/);
  assert.match(server, /professionalAuth\(\)/);
  assert.match(server, /emailRedirectTo: `\$\{SITE_URL\}\/therapists\/auth\/callback`/);
  const signInRoute = readFileSync(
    "src/app/therapists/api/auth/sign-in/route.ts",
    "utf8",
  );
  assert.match(
    signInRoute,
    /emailRedirectTo: `\$\{SITE_URL\}\/therapists\/auth\/callback`/,
  );
});

test("claim confirmation copy tells the claimant the sign-in email is coming", () => {
  const form = readFileSync("src/app/therapists/claim/ClaimForm.tsx", "utf8");
  assert.match(form, /sign-in email is on its way/i);
  assert.match(form, /spam folder/);
});
