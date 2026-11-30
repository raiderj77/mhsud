import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import nextConfig from "../next.config.mjs";

const read = (file) => readFile(new URL(`../${file}`, import.meta.url), "utf8");

// The WHO noncommercial notice as it appears on the main AUDIT-C page
// (src/app/audit-c-alcohol-screen/AUDITCClient.tsx). The embed page must carry
// it word for word.
const WHO_NOTICE =
  "The AUDIT-C is derived from the AUDIT developed by the World Health Organization. It is not public domain. MindCheck Tools treats it under the same noncommercial boundary as the AUDIT and keeps this screening free and separate from any paid product.";

test("embed route reuses the AUDIT-C client and carries the WHO notice verbatim", async () => {
  const [embedPage, mainClient] = await Promise.all([
    read("src/app/embed/audit-c/page.tsx"),
    read("src/app/audit-c-alcohol-screen/AUDITCClient.tsx"),
  ]);
  assert.match(embedPage, /AUDITCClient/);
  assert.ok(
    mainClient.includes(WHO_NOTICE),
    "the main AUDIT-C client carries the reference WHO notice",
  );
  assert.ok(
    embedPage.includes(WHO_NOTICE),
    "the embed page carries the WHO noncommercial notice verbatim",
  );
});

test("framing opens only for the embed route", async () => {
  const rules = await nextConfig.headers();
  const globalRule = rules.find((entry) => entry.source === "/(.*)");
  assert.ok(globalRule, "the global header rule still exists");
  assert.equal(
    globalRule.headers.find((header) => header.key === "X-Frame-Options").value,
    "DENY",
  );
  assert.match(
    globalRule.headers.find((header) => header.key === "Content-Security-Policy").value,
    /frame-ancestors 'none'/,
  );

  const embedRule = rules.find((entry) => entry.source === "/embed/audit-c");
  assert.ok(embedRule, "an embed-specific header rule exists");
  const embedXfo = embedRule.headers.find(
    (header) => header.key === "X-Frame-Options",
  );
  assert.ok(embedXfo, "the embed rule sets X-Frame-Options explicitly");
  assert.notEqual(embedXfo.value, "DENY");
  assert.notEqual(embedXfo.value, "SAMEORIGIN");
  assert.match(
    embedRule.headers.find((header) => header.key === "Content-Security-Policy").value,
    /frame-ancestors \*/,
  );
  assert.ok(
    rules.indexOf(embedRule) > rules.indexOf(globalRule),
    "the embed rule follows the global rule so its framing headers win",
  );
});

test("embed route keeps the screener privacy headers while framing stays open", async () => {
  const rules = await nextConfig.headers();
  const embedRule = rules.find((entry) => entry.source === "/embed/audit-c");
  assert.ok(embedRule, "an embed-specific header rule exists");
  const embedHeader = (key) =>
    embedRule.headers.find((header) => header.key === key)?.value;
  assert.equal(
    embedHeader("Cache-Control"),
    "private, no-store, max-age=0, must-revalidate",
    "the embed is served private and no-store, matching the main screener",
  );
  assert.equal(embedHeader("CDN-Cache-Control"), "no-store");
  assert.equal(
    embedHeader("Referrer-Policy"),
    "no-referrer",
    "the embed sends no referrer, matching the main screener",
  );
  assert.equal(embedHeader("X-Frame-Options"), "ALLOWALL");
  assert.match(embedHeader("Content-Security-Policy"), /frame-ancestors \*/);
});

test("main AUDIT-C page keeps its privacy and framing protections", async () => {
  const rules = await nextConfig.headers();
  const globalRule = rules.find((entry) => entry.source === "/(.*)");
  assert.ok(globalRule, "the global header rule still exists");
  assert.equal(
    globalRule.headers.find((header) => header.key === "X-Frame-Options").value,
    "DENY",
  );
  assert.match(
    globalRule.headers.find((header) => header.key === "Content-Security-Policy").value,
    /frame-ancestors 'none'/,
  );
  const healthRule = rules.find(
    (entry) =>
      typeof entry.source === "string" &&
      entry.source.includes("audit-c-alcohol-screen"),
  );
  assert.ok(
    healthRule,
    "the health-content header rule still covers the main AUDIT-C page",
  );
  assert.equal(
    healthRule.headers.find((header) => header.key === "Referrer-Policy").value,
    "no-referrer",
  );
});
