import assert from "node:assert/strict";
import { test } from "node:test";
import { activeZipPrefix, matchesName, nameMatchScore, nameTokens } from "../src/lib/therapistsCore.mjs";

test("name search matches a full name regardless of case", () => {
  assert.equal(nameMatchScore("ALLISON SINCLAIR", "Allison Sinclair"), 4);
  assert.equal(matchesName("ALLISON SINCLAIR", "allison sinclair"), true);
  assert.equal(nameMatchScore("SAPNA NAIR", "Sapna Nair"), 4);
});

test("name search matches a last name only", () => {
  assert.equal(matchesName("ALLISON SINCLAIR", "Sinclair"), true);
  assert.equal(matchesName("SAPNA NAIR", "NAIR"), true);
  assert.equal(matchesName("CHRISTINA SINCLAIR", "Sinclair"), true);
});

test("name search matches partial name parts", () => {
  assert.equal(matchesName("ALLISON SINCLAIR", "Alli Sinc"), true);
  assert.equal(matchesName("SAPNA NAIR", "Sap"), true);
  assert.equal(matchesName("ALLISON SINCLAIR", "Allison S"), true);
});

test("name search tolerates swapped name order", () => {
  assert.equal(matchesName("ALLISON SINCLAIR", "Sinclair Allison"), true);
  assert.equal(nameMatchScore("ALLISON SINCLAIR", "Sinclair Allison"), 1);
});

test("name search ranks an exact full name above a partial hit", () => {
  assert.ok(nameMatchScore("ALLISON SINCLAIR", "Allison Sinclair") > nameMatchScore("ALLISON SINCLAIR", "Sinclair"));
  assert.ok(nameMatchScore("ALLISON SINCLAIR", "Sinclair") > nameMatchScore("ALLISON SINCLAIR", "Sinclair Allison"));
});

test("name search ignores credential words typed after the name", () => {
  assert.equal(nameMatchScore("SAPNA NAIR", "Sapna Nair LPCC"), 4);
  assert.equal(matchesName("ALLISON SINCLAIR", "Allison Sinclair LMFT"), true);
});

test("name search handles multi-part and accented names", () => {
  assert.equal(matchesName("DAPHNE DE LA ROSA", "De La Rosa"), true);
  assert.equal(matchesName("JOSE PENA", "José Peña"), true);
  assert.deepEqual(nameTokens("HELEN WREN-RUSS"), ["helen", "wren", "russ"]);
  assert.equal(matchesName("HELEN WREN-RUSS", "Wren-Russ"), true);
});

test("name search returns no match for an unknown name", () => {
  assert.equal(nameMatchScore("ALLISON SINCLAIR", "Zzznomatch"), -1);
  assert.equal(matchesName("ALLISON SINCLAIR", "Zzznomatch"), false);
  assert.equal(matchesName("SAPNA NAIR", "Sinclair"), false);
});

test("name search with only a credential or no text matches nothing by name", () => {
  assert.equal(nameMatchScore("ALLISON SINCLAIR", "LMFT"), -1);
  assert.equal(nameMatchScore("ALLISON SINCLAIR", ""), 0);
  assert.equal(nameMatchScore("ALLISON SINCLAIR", "   "), 0);
});

test("ZIP filter activates at three digits and prefix matches", () => {
  assert.equal(activeZipPrefix("93940"), "93940");
  assert.equal(activeZipPrefix("939"), "939");
  assert.equal(activeZipPrefix("9394"), "9394");
  assert.equal(activeZipPrefix("93940-1234"), "93940");
  assert.equal(activeZipPrefix("93"), "");
  assert.equal(activeZipPrefix(""), "");
  assert.equal(activeZipPrefix("abcde"), "");
});
