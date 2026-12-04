import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { FACILITY_CORRECTIONS, applyFacilityCorrections } from "../src/lib/facilityCorrections.mjs";

const read = (relative) => readFile(new URL(`../${relative}`, import.meta.url), "utf8");
const TARGET = "/facilities/ca/salinas/sun-street-centers-2";

// Sun Street Centers, 128 East Alisal Street, Salinas: SAMHSA lists
// intensive outpatient treatment at this address; the provider
// identifies the site as a prevention center. The record must not
// present the address as an IOP destination (plan Amendment 2).
test("the Sun Street Alisal record loses the IOP setting and gains the correction note", async () => {
  const ca = JSON.parse(await read("src/data/facilities/by-state/CA.json"));
  const raw = ca.find((f) => f.path === TARGET);
  assert.ok(raw, "target record exists in the generated dataset");
  assert.equal(raw.street1, "128 East Alisal Street");
  // Pin the source claim too: if a future ingest drops it upstream,
  // this failure says the correction may be retired, not silently kept.
  assert.ok(raw.settings.includes("Intensive outpatient treatment"), "source data carries the IOP claim");
  const [fixed] = applyFacilityCorrections([raw]);
  assert.ok(!fixed.settings.includes("Intensive outpatient treatment"));
  assert.ok(fixed.settings.includes("Outpatient"), "uncontested settings stay");
  assert.match(fixed.correctionNote, /prevention center/i);
  assert.match(fixed.correctionNote, /Monterey County ACCESS/);
  assert.match(fixed.correctionNote, /888-258-6029/);
});

test("corrections touch only keyed records and never mutate the generated data", () => {
  const other = { path: "/facilities/ca/salinas/someone-else", settings: ["Intensive outpatient treatment"] };
  const [untouched] = applyFacilityCorrections([other]);
  assert.equal(untouched, other, "unkeyed records pass through by reference");
  const raw = { path: TARGET, settings: ["Outpatient", "Intensive outpatient treatment"] };
  const [fixed] = applyFacilityCorrections([raw]);
  assert.notEqual(fixed, raw);
  assert.deepEqual(raw.settings, ["Outpatient", "Intensive outpatient treatment"], "input record is not mutated");
  assert.deepEqual(fixed.settings, ["Outpatient"]);
});

test("the correction is wired at the single load point and rendered on the record page", async () => {
  const [lib, page] = await Promise.all([
    read("src/lib/facilities.ts"),
    read("src/app/facilities/[state]/[city]/[slug]/page.tsx"),
  ]);
  assert.match(lib, /applyFacilityCorrections\(mod\.default\)/);
  assert.match(lib, /correctionNote\?: string/);
  assert.match(page, /facility\.correctionNote/);
  assert.ok(Object.keys(FACILITY_CORRECTIONS).includes(TARGET));
});
