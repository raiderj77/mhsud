import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  collectProviders,
  HAND_ADDED_PROVIDERS,
  preserveHandAddedProviders,
} from "../scripts/ingest-therapists.mjs";

// Dottie HALT, Ledger Handoffs row 92: Jason Ramirez's directory record
// (NPI 1689024218) was added by hand in PR 228 because his only NPPES
// taxonomy is Counselor, Addiction (101YA0400X), which the covered-family
// filter excludes. A registry refresh must preserve the hand-added
// record verbatim instead of silently dropping the listing.

const jasonRegistryRow = {
  number: "1689024218",
  enumeration_type: "NPI-1",
  basic: { first_name: "JASON", last_name: "RAMIREZ", credential: "RADT-1" },
  addresses: [
    {
      address_purpose: "LOCATION",
      city: "Salinas",
      state: "CA",
      postal_code: "93901",
      telephone_number: "8317894938",
    },
  ],
  taxonomies: [
    { code: "101YA0400X", desc: "Counselor, Addiction", license: "R-1206980715", state: "CA" },
  ],
};

async function* rowsOf(rows) {
  for (const row of rows) yield row;
}

test("the registry collect drops the A0400-only record", async () => {
  const collected = await collectProviders(rowsOf([jasonRegistryRow]));
  assert.deepEqual(collected, []);
});

test("preservation re-adds the hand-added record verbatim", () => {
  const preserved = preserveHandAddedProviders([]);
  assert.equal(preserved.length, HAND_ADDED_PROVIDERS.length);
  assert.deepEqual(preserved.find((p) => p.npi === "1689024218"), HAND_ADDED_PROVIDERS[0]);
});

test("a simulated refresh keeps the record end to end", async () => {
  const collected = await collectProviders(rowsOf([jasonRegistryRow]));
  const preserved = preserveHandAddedProviders(collected);
  assert.deepEqual(preserved.find((p) => p.npi === "1689024218"), HAND_ADDED_PROVIDERS[0]);
});

test("preservation never overwrites a collected record for the same NPI", () => {
  const collected = [{ ...HAND_ADDED_PROVIDERS[0], credential: "CADC-II" }];
  const preserved = preserveHandAddedProviders(collected);
  assert.equal(preserved.length, 1);
  assert.equal(preserved[0].credential, "CADC-II");
});

test("the shipped snapshot matches the preserved record exactly", () => {
  const snapshot = JSON.parse(readFileSync("src/data/therapists/by-state/CA.json", "utf8"));
  const providers = Array.isArray(snapshot) ? snapshot : snapshot.providers;
  assert.deepEqual(
    providers.find((p) => p.npi === "1689024218"),
    HAND_ADDED_PROVIDERS[0],
  );
});
