import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { load } from "cheerio";

test("cheerio parses consecutive low surrogates without throwing", () => {
  // GHSA-wp8c-jm64-5g84: parse5 before 8.1.1 throws an uncaught RangeError.
  assert.doesNotThrow(() => load("<p>\uDC00\uDC00</p>"));
  assert.doesNotThrow(() => load("<p>\uDC00\uDC00</p>", null, false));
});

test("cheerio keeps the document, fragment and sitemap parsing the audit scripts use", () => {
  const $ = load('<!doctype html><html lang="en"><head><title>Fictional &amp; page</title><meta name="description" content="Example"></head><body><h1>One</h1><table><tr><td>\u{1F642}</td></tr></table><a href="/a?b=1&amp;c=2">Link</a></body></html>');
  assert.equal($("title").text(), "Fictional & page");
  assert.equal($("html").attr("lang"), "en");
  assert.equal($('meta[name="description"]').attr("content"), "Example");
  assert.equal($("table > tbody > tr > td").text(), "\u{1F642}");
  assert.equal($("a").attr("href"), "/a?b=1&c=2");
  assert.match($.html(), /^<!DOCTYPE html><html lang="en">/i);
  assert.equal(load("<li>One<li>Two", null, false)("li").length, 2);
  const xml = load("<urlset><url><loc>https://example.test/</loc></url></urlset>", { xmlMode: true });
  assert.equal(xml("url > loc").first().text(), "https://example.test/");
});

test("the lockfile resolves only patched parse5 releases", async () => {
  const lock = JSON.parse(await readFile(new URL("../package-lock.json", import.meta.url), "utf8"));
  const versions = Object.entries(lock.packages)
    .filter(([path]) => /(?:^|\/)node_modules\/parse5$/.test(path))
    .map(([, { version }]) => version);
  assert.ok(versions.length > 0);
  for (const version of versions) {
    const [major, minor, patch] = version.split(".").map(Number);
    assert.ok(major > 8 || (major === 8 && (minor > 1 || (minor === 1 && patch >= 1))), version);
  }
});
