import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  facilityCityRedirects,
  facilityRedirects,
} from "../config/facility-redirects.mjs";

// Dottie HALT, Ledger Handoffs row 94: URLs retired by the canonical-city
// cleanup (PR 229) must redirect permanently to their matching live
// pages. These tests pin the map against the current directory data:
// every destination is a real page today, every source is genuinely
// retired, and the two 404s Dottie proved live are covered.

const facilities = JSON.parse(
  readFileSync("src/data/facilities/by-state/CA.json", "utf8"),
);
const livePaths = new Set(facilities.map((f) => f.path));
const index = JSON.parse(readFileSync("src/data/facilities/index.json", "utf8"));
const liveCitySlugs = new Set();
for (const state of index.states) {
  for (const city of state.cities) liveCitySlugs.add(city.slug);
}

test("every facility redirect lands on a live facility page", () => {
  assert.ok(facilityRedirects.length >= 88, "map covers the PR 229 moves");
  for (const { source, destination, permanent } of facilityRedirects) {
    assert.equal(permanent, true, source);
    assert.ok(
      livePaths.has(destination),
      `destination is not a live facility path: ${destination}`,
    );
    assert.ok(
      !livePaths.has(source),
      `source is still a live facility path: ${source}`,
    );
    assert.notEqual(source, destination);
  }
});

test("redirect sources are unique", () => {
  const sources = facilityRedirects.map((r) => r.source);
  assert.equal(new Set(sources).size, sources.length);
  const citySources = facilityCityRedirects.map((r) => r.source);
  assert.equal(new Set(citySources).size, citySources.length);
});

test("every retired city page lands on a live city page", () => {
  assert.equal(facilityCityRedirects.length, 30);
  for (const { source, destination, permanent } of facilityCityRedirects) {
    assert.equal(permanent, true, source);
    const sourceSlug = source.split("/").pop();
    const destinationSlug = destination.split("/").pop();
    assert.ok(
      !liveCitySlugs.has(sourceSlug),
      `source city still live: ${sourceSlug}`,
    );
    assert.ok(
      liveCitySlugs.has(destinationSlug),
      `destination city not live: ${destinationSlug}`,
    );
  }
});

test("the two 404s Dottie proved are covered", () => {
  const bySource = new Map(facilityRedirects.map((r) => [r.source, r.destination]));
  assert.equal(
    bySource.get("/facilities/ca/ventura/aegis-treatment-centers-llc"),
    "/facilities/ca/san-buenaventura-ventura/aegis-treatment-centers-llc",
  );
  const cityBySource = new Map(
    facilityCityRedirects.map((r) => [r.source, r.destination]),
  );
  assert.equal(
    cityBySource.get("/facilities/ca/ventura"),
    "/facilities/ca/san-buenaventura-ventura",
  );
});

test("next.config serves the facility redirect map", () => {
  const config = readFileSync("next.config.mjs", "utf8");
  assert.match(config, /facilityRedirects/);
  assert.match(config, /facilityCityRedirects/);
  assert.match(config, /from "\.\/config\/facility-redirects\.mjs"/);
});
