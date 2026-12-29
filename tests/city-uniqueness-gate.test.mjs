// Instrument proof for the city page uniqueness gate (MISTAKES rule 6:
// never cite a check that has not been proven to fire). These fixtures
// pin the gate's three behaviors: a duplicated page fails on pairwise
// similarity, a page with too little of its own data fails on the
// own-data floor, and two genuinely different data-rich pages pass.

import test from "node:test";
import assert from "node:assert/strict";
import { measurePages } from "../scripts/lib/cityUniqueness.mjs";

const NAMES = ["Alpha City", "Beta City"];

function page({ prose, data }) {
  return `<!doctype html><html><body><main>
    <p>${prose}</p>
    <section data-city-block="composition"><p>${data}</p></section>
    <section data-city-block="sample"><p>sample names only</p></section>
  </main></body></html>`;
}

const SHARED_PROSE =
  "this directory page explains how to look for a licensed clinician and what to check before booking an appointment with any provider listed here in the registry today";

test("gate fires on a planted duplicate page", () => {
  const html = page({ prose: SHARED_PROSE, data: "one two three four five six seven eight nine ten eleven twelve" });
  const result = measurePages(
    [
      { slug: "alpha-city", html },
      { slug: "beta-city", html },
    ],
    NAMES,
  );
  assert.equal(result.pass, false);
  assert.equal(result.worstPair.share, 1);
  assert.ok(result.failures.some(line => line.includes("shared prose 8-grams")));
});

test("gate fires when a page carries too little of its own data", () => {
  const html = page({
    prose: `${SHARED_PROSE} ${SHARED_PROSE} ${SHARED_PROSE}`,
    data: "tiny",
  });
  const result = measurePages([{ slug: "alpha-city", html }], NAMES);
  assert.equal(result.pass, false);
  assert.ok(result.failures.some(line => line.includes("own-data share")));
});

test("gate passes two genuinely different data-rich pages", () => {
  const a = page({
    prose:
      "harbor clinics cluster near the waterfront where ferries dock and fishermen mend nets beside quiet morning markets",
    data: "anchovies basil cedar dunes elm fig grove harbor iris juniper kelp laurel maple nettle orchid pier quince rowan sorrel",
  });
  const b = page({
    prose:
      "desert practices spread across dry basins where miners once dug copper beneath hot winds and distant red mesas",
    data: "agave basalt cactus dust ember flint gypsum hematite ironwood jasper kaolin limestone mesquite niter opal pumice quartz",
  });
  const result = measurePages(
    [
      { slug: "alpha-city", html: a },
      { slug: "beta-city", html: b },
    ],
    NAMES,
  );
  assert.equal(result.pass, true, result.failures.join("; "));
  assert.equal(result.worstPair.share, 0);
});
