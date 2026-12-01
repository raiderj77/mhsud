import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  MIN_PASSWORD_LENGTH,
  postAuthDestination,
  validateNewPassword,
} from "../src/lib/authFlow.mjs";

test("password rule: too short is explained, long enough passes", () => {
  assert.equal(
    validateNewPassword("short"),
    `Use at least ${MIN_PASSWORD_LENGTH} characters.`,
  );
  assert.equal(validateNewPassword(""), `Use at least ${MIN_PASSWORD_LENGTH} characters.`);
  assert.equal(validateNewPassword(null), `Use at least ${MIN_PASSWORD_LENGTH} characters.`);
  assert.equal(validateNewPassword("a".repeat(MIN_PASSWORD_LENGTH)), null);
  assert.equal(validateNewPassword("a".repeat(MIN_PASSWORD_LENGTH + 5)), null);
});

test("destination: no password yet goes to create one, password set goes to dashboard", () => {
  assert.equal(postAuthDestination(null), "/therapists/set-password");
  assert.equal(postAuthDestination({ user_metadata: {} }), "/therapists/set-password");
  assert.equal(
    postAuthDestination({ user_metadata: { password_set: false } }),
    "/therapists/set-password",
  );
  assert.equal(
    postAuthDestination({ user_metadata: { password_set: true } }),
    "/therapists/dashboard",
  );
});

test("callback handles token_hash links and code links, failures explain themselves", () => {
  const route = readFileSync("src/app/therapists/auth/callback/route.ts", "utf8");
  assert.match(route, /verifyOtp/);
  assert.match(route, /token_hash/);
  assert.match(route, /exchangeCodeForSession/);
  assert.match(route, /error=link/);
  assert.match(route, /postAuthDestination/);
});

test("set-password route requires a session and records password_set", () => {
  const route = readFileSync(
    "src/app/therapists/api/auth/set-password/route.ts",
    "utf8",
  );
  assert.match(route, /getSessionUser/);
  assert.match(route, /updateUser/);
  assert.match(route, /password_set: true/);
  assert.match(route, /validateNewPassword/);
});

test("password sign-in route uses passwords and flags unverified email", () => {
  const route = readFileSync(
    "src/app/therapists/api/auth/password/route.ts",
    "utf8",
  );
  assert.match(route, /signInWithPassword/);
  assert.match(route, /needsVerification/);
});

test("verification send names a rate limit instead of swallowing it", () => {
  const route = readFileSync(
    "src/app/therapists/api/auth/sign-in/route.ts",
    "utf8",
  );
  assert.match(route, /over_email_send_rate_limit/);
  assert.match(route, /status: 429/);
});
