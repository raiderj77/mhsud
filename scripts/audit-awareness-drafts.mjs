/** Read-only release checks on localhost or the exact production domain only. */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseAuditHtml, elements, inside, attr, attrEquals, textContent } from "./lib/audit-html.mjs";
import ts from "typescript";

const source = await readFile(new URL("../src/lib/awarenessArticles.ts", import.meta.url), "utf8");
const moduleText = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { awarenessArticles, getReleasedAwarenessArticles, getAwarenessRelease, awarenessArticlePath, AWARENESS_HUB_PATH } = await import(`data:text/javascript;base64,${Buffer.from(moduleText).toString("base64")}`);
const origin = process.argv[2] ?? "http://localhost:3100";
assert.ok(["http://localhost:3100", "https://mindchecktools.com"].includes(origin), "fixed local or canonical production origin only");
const routes = getReleasedAwarenessArticles().map(a => awarenessArticlePath(a.slug));
const unreleasedRoutes = [AWARENESS_HUB_PATH, ...awarenessArticles.filter(a => !getAwarenessRelease(a.slug)).map(a => awarenessArticlePath(a.slug))];
const sitemapResponse = await fetch(`${origin}/sitemap.xml`);
assert.equal(sitemapResponse.status, 200);
const sitemap = await sitemapResponse.text();
for (const route of routes) assert.ok(sitemap.includes(`https://mindchecktools.com${route}</loc>`), route);
for (const route of unreleasedRoutes) assert.ok(!sitemap.includes(route), "unapproved drafts must not appear in the sitemap");
const internalRoutes = new Set();
for (const route of routes) {
  const response = await fetch(origin + route, { redirect: "manual" });
  assert.equal(response.status, 200, route);
  assert.match(response.headers.get("cache-control"), /no-store/);
  assert.equal(response.headers.get("referrer-policy"), "no-referrer");
  const document = parseAuditHtml(await response.text());
  const main = elements(document, "main");
  const mainText = main.map(textContent).join("");
  const mainLinks = inside(main, "a");
  assert.equal(inside(main, "h1").length, 1);
  assert.equal(inside(main, "input", "textarea", "form").length, 0);
  assert.equal(attr(elements(document, "link").find(el => attrEquals(el, "rel", "canonical")), "href"), `https://mindchecktools.com${route}`);
  for (const name of ["robots", "googlebot"]) {
    const robots = attr(elements(document, "meta").find(el => attrEquals(el, "name", name)), "content");
    assert.match(robots, /\bindex\b/);
    assert.doesNotMatch(robots, /noindex|nofollow|noimageindex/);
  }
  assert.doesNotMatch(response.headers.get("x-robots-tag") ?? "", /noindex|nofollow/);
  assert.ok(attr(elements(document, "meta").find(el => attrEquals(el, "name", "description")), "content")?.length > 50);
  assert.ok(!mainText.includes("qualified human review pending"));
  assert.ok(mainText.includes("Addiction-related educational content reviewed and approved by"));
  assert.ok(mainText.includes("Jason Ramirez"));
  assert.ok(mainLinks.some(el => attr(el, "href") === "tel:988"));
  assert.ok(mainLinks.some(el => attr(el, "href") === "sms:988"));
  assert.ok(mainLinks.some(el => attr(el, "href") === "tel:911"));
  assert.equal(elements(document, "script").filter(el => attr(el, "src") !== undefined).filter(el => /googletagmanager|google-analytics|googlesyndication|doubleclick|insights\/script|vercel-scripts/.test(attr(el, "src") ?? "")).length, 0);
  const articleSchemas = [];
  for (const element of elements(document, "script").filter(el => attrEquals(el, "type", "application/ld+json"))) {
    const json = JSON.parse(textContent(element));
    assert.ok(!JSON.stringify(json).includes('"reviewedBy"'));
    for (const item of Array.isArray(json) ? json : [json]) if (item["@type"] === "Article") articleSchemas.push(item);
  }
  assert.equal(articleSchemas.length, 1);
  assert.equal(articleSchemas[0].creativeWorkStatus, "Published");
  assert.equal(articleSchemas[0].datePublished, "2026-08-26");
  const release = getAwarenessRelease(route.split("/").at(-1));
  assert.equal(articleSchemas[0].dateModified, release.sourceCorrectedOn ?? release.publishedOn);
  if (release.sourceCorrectedOn) {
    assert.ok(mainText.includes("This is not a new clinical review"));
    assert.ok(mainText.includes("August 25 through August 31, 2026"));
    assert.ok(!mainText.includes("SAMHSA also maintains an Overdose Awareness Week toolkit"));
  }
  for (const el of inside(main, "img")) {
    assert.ok(attr(el, "alt")?.length > 20);
    const src = new URL(attr(el, "src"), origin);
    assert.equal(src.origin, origin);
    assert.equal((await fetch(src)).status, 200);
  }
  for (const el of mainLinks.filter(el => attr(el, "href") !== undefined)) {
    const href = attr(el, "href");
    if (href.startsWith("#")) assert.equal(elements(document).filter(el => attr(el, "id") === href.slice(1)).length, 1, href);
    if (href.startsWith("/")) internalRoutes.add(href);
    for (const unreleased of unreleasedRoutes) assert.notEqual(href, unreleased);
  }
  console.log(`PASS ${route}: 200; indexable; correct canonical; review credit/schema; images; crisis actions; no forms or tracking tags`);
}
for (const route of internalRoutes) {
  assert.ok(!/[?#]/.test(route));
  assert.ok(!/\/results?(?:\/|$)/.test(route));
  assert.equal((await fetch(origin + route, { redirect: "manual" })).status, 200, route);
}
assert.equal((await fetch(`${origin}/awareness/unlisted`, { redirect: "manual" })).status, 404);
for (const route of unreleasedRoutes) {
  const response = await fetch(origin + route, { redirect: "manual" });
  assert.equal(response.status, 404, route);
  const document = parseAuditHtml(await response.text());
  assert.equal(inside(elements(document, "main"), "article").length, 0, "draft article content must not render");
}
const evidenceResponse = await fetch(`${origin}/clinical-evidence`);
assert.equal(evidenceResponse.status, 200);
const evidence = parseAuditHtml(await evidenceResponse.text());
const evidenceLinks = inside(elements(evidence, "main"), "a");
for (const route of routes) assert.ok(evidenceLinks.some(el => attr(el, "href") === route), "approved articles need a public incoming link");
console.log(`PASS ${internalRoutes.size} internal links; 3 unapproved routes and unknown slug return 404; sitemap includes only the approved pair; public incoming links present`);
