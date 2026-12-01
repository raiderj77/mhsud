import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = relative => readFile(new URL(`../${relative}`, import.meta.url), "utf8");

// The detail filters are a directory-page behavior: they run over claimed
// overlay data, hide unclaimed listings while on, and must say so plainly.
// The matching logic itself is unit-tested in professional-core.test.mjs;
// these tests pin the page wiring and the honesty copy.
test("the directory page wires detail filters over claimed overlays only", async () => {
  const page = await read("src/app/therapists/page.tsx");
  assert.match(page, /getClaimedOverlays/);
  assert.match(page, /parseDetailFilters\(search\)/);
  assert.match(page, /hasDetailFilters\(detailFilters\)/);
  assert.match(page, /matchesDetailFilters\(overlay, detailFilters\)/);
  // The filter controls exist and are labeled with the claimed-only scope.
  assert.match(page, /More filters \(claimed profiles only\)/);
  for (const name of ["insurance", "language", "modality", "fee_min", "fee_max", "telehealth", "availability"]) {
    assert.ok(page.includes(`name="${name}"`), name);
  }
  // Modality options come from the canonical list, not free text.
  assert.match(page, /MODALITIES\.map\(modality => <option key=\{modality\.id\} value=\{modality\.id\}>/);
});

test("the directory page states the claimed-only scope and honest empty state", async () => {
  const page = await read("src/app/therapists/page.tsx");
  assert.match(page, /Detail filters are on, so these results are claimed profiles only/);
  assert.match(page, /claimedInScope/);
  assert.match(page, /Unclaimed listings are hidden while detail filters are on/);
  assert.match(page, /No claimed profiles match these detail filters/);
  // Pagination keeps the detail parameters instead of dropping them.
  assert.match(page, /params\.set\("modality", detailFilters\.modality\)/);
  assert.match(page, /params\.set\("availability", detailFilters\.availability\)/);
});

test("claimed overlays come from the profiles table with the filter fields", async () => {
  const server = await read("src/lib/professionalServer.ts");
  assert.match(server, /export async function getClaimedOverlays\(\)/);
  assert.match(server, /"slug,insurances,languages,modalities,specialty_fees,session_fee,telehealth,accepting_new,availability_status"/);
});
