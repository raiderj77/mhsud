import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { matchesName, matchesNpi, normalizeNpiQuery } from "../src/lib/therapistsCore.mjs";

const snapshot = JSON.parse(await readFile(new URL("../src/data/therapists/by-state/CA.json", import.meta.url), "utf8"));
const providers = snapshot.providers;

function byNpi(query) {
  return providers.filter(provider => matchesNpi(provider.npi, query));
}

test("NPI search finds the exact provider by the full 10 digit number", () => {
  const hits = byNpi("1689024218");
  assert.equal(hits.length, 1);
  assert.equal(hits[0].name, "JASON RAMIREZ");
  assert.equal(hits[0].city, "Salinas");
  assert.equal(hits[0].slug, "jason-ramirez-1689024218");
});

test("NPI search tolerates dashes and spaces typed between digits", () => {
  assert.equal(normalizeNpiQuery("168-902-4218"), "1689024218");
  assert.equal(normalizeNpiQuery("168 902 4218"), "1689024218");
  assert.equal(byNpi("168-902-4218").length, 1);
  assert.equal(byNpi("168-902-4218")[0].slug, "jason-ramirez-1689024218");
  assert.equal(byNpi("168 902 4218").length, 1);
});

test("NPI search never matches a partial number", () => {
  assert.equal(normalizeNpiQuery("168902421"), "");
  assert.equal(normalizeNpiQuery("16890242"), "");
  assert.equal(matchesNpi("1689024218", "168902421"), false);
  assert.equal(byNpi("168902421").length, 0);
});

test("NPI search returns nothing for an unknown 10 digit number", () => {
  assert.equal(normalizeNpiQuery("9999999999"), "9999999999");
  assert.equal(matchesNpi("1689024218", "9999999999"), false);
  assert.equal(byNpi("9999999999").length, 0);
});

test("NPI search ignores empty and non numeric input", () => {
  assert.equal(normalizeNpiQuery(""), "");
  assert.equal(normalizeNpiQuery("Sinclair"), "");
  assert.equal(matchesNpi("1689024218", ""), false);
  assert.equal(matchesNpi("1689024218", "Sinclair"), false);
});

test("name search behavior is unchanged alongside NPI search", () => {
  assert.equal(matchesName("ALLISON SINCLAIR", "Allison Sinclair"), true);
  assert.equal(matchesName("SAPNA NAIR", "Sapna Nair"), true);
  assert.equal(matchesName("SAPNA NAIR", "Sinclair"), false);
});
