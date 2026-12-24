import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { parseAuditHtml, parseAuditFragment, serialize, elements, inside, attr, attrEquals, textContent, readSitemapLocations } from "../scripts/lib/audit-html.mjs";

test("the audit HTML parser handles consecutive low surrogates without throwing", () => {
  // GHSA-wp8c-jm64-5g84: parse5 before 8.1.1 throws an uncaught RangeError.
  assert.doesNotThrow(() => parseAuditHtml("<p>\uDC00\uDC00</p>"));
  assert.doesNotThrow(() => parseAuditFragment("<p>\uDC00\uDC00</p>"));
});

test("the audit keeps document, fragment and sitemap parsing semantics", () => {
  const doc = parseAuditHtml('<!doctype html><html lang="en"><head><title>Fictional &amp; page</title><meta name="description" content="Example"></head><body><main><h1>One</h1><table><tr><td>\u{1F642}</td></tr></table><a href="/a?b=1&amp;c=2">Link</a></main></body></html>');
  assert.equal(textContent(elements(doc, "title")[0]), "Fictional & page");
  assert.equal(attr(elements(doc, "html")[0], "lang"), "en");
  assert.equal(attr(elements(doc, "meta").find(el => attrEquals(el, "name", "description")), "content"), "Example");
  assert.equal(textContent(inside(elements(doc, "tbody"), "td")[0]), "\u{1F642}");
  assert.equal(attr(elements(doc, "a")[0], "href"), "/a?b=1&c=2");
  assert.match(serialize(doc), /^<!DOCTYPE html><html lang="en">/i);
  assert.equal(elements(parseAuditFragment("<li>One<li>Two"), "li").length, 2);
  assert.deepEqual(readSitemapLocations('<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://example.test/a?b=1&amp;c=2</loc></url></urlset>'), ["https://example.test/a?b=1&c=2"]);
});

test("the static parser preserves audit boundaries and does not silently accept malformed XML", () => {
  const doc = parseAuditHtml('<main><h1>One</h1><script type="application/ld+json">{"@type":"Article"}</script><template><script src="https://example.test/script.js"></script></template></main>');
  assert.equal(inside(elements(doc, "main"), "h1").length, 1);
  const scripts = elements(doc, "script");
  assert.equal(scripts.length, 2);
  assert.deepEqual(JSON.parse(textContent(scripts[0])), { "@type": "Article" });
  assert.equal(attr(scripts[1], "src"), "https://example.test/script.js");
  assert.throws(() => readSitemapLocations("<urlset><url><loc>https://example.test/</url></urlset>"));
  assert.throws(() => readSitemapLocations("<!DOCTYPE urlset><urlset/>"), /DTD/);
});

test("the lockfile resolves only patched parse5 and selector parser releases and removes domutils", async () => {
  const lock = JSON.parse(await readFile(new URL("../package-lock.json", import.meta.url), "utf8"));
  const versions = name => Object.entries(lock.packages)
    .filter(([path]) => path === "node_modules/" + name || path.endsWith("/node_modules/" + name))
    .map(([, { version }]) => version);
  for (const [name, minimum] of [["parse5", [8, 1, 1]], ["postcss-selector-parser", [7, 1, 8]]]) {
    assert.ok(versions(name).length > 0);
    for (const version of versions(name)) {
      const [major, minor, patch] = version.split(".").map(Number);
      assert.ok(major > minimum[0] || (major === minimum[0] && (minor > minimum[1] || (minor === minimum[1] && patch >= minimum[2]))), version);
    }
  }
  assert.deepEqual(versions("domutils"), []);
  assert.deepEqual(versions("cheerio"), []);
});
