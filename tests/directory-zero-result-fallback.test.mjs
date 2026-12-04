import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  basicSearchParams,
  detailFilterMode,
  matchesDetailFilters,
  parseDetailFilters,
} from "../src/lib/professionalCore.mjs";

const read = (relative) => readFile(new URL(`../${relative}`, import.meta.url), "utf8");

const filtersOn = parseDetailFilters({ insurance: "Aetna" });
const filtersOff = parseDetailFilters({});

// The bug this build fixes: getClaimedOverlays returns null when the
// claimed-profile lookup fails, and the page read that as "zero claimed
// profiles match, 0 of 0". A failed lookup must mean the detail filters
// are unavailable, never that the claimed directory is empty.
test("lookup failure reads as unavailable, never as zero claimed profiles", () => {
  assert.equal(detailFilterMode(null, filtersOn), "unavailable");
  // No detail filters requested: the lookup result changes nothing.
  assert.equal(detailFilterMode(null, filtersOff), "off");
  assert.equal(detailFilterMode([], filtersOff), "off");
});

test("a successful lookup with zero claimed matches is a genuine zero", () => {
  // The lookup succeeded and returned nobody: the mode is "applied",
  // so the zero the visitor sees is real, not a lookup artifact.
  assert.equal(detailFilterMode([], filtersOn), "applied");
  const overlay = {
    insurances: ["Aetna"], languages: [], modalities: [], specialty_fees: [],
    session_fee: "", telehealth: false, accepting_new: false, availability_status: null,
  };
  assert.equal(detailFilterMode([overlay], filtersOn), "applied");
  assert.equal(matchesDetailFilters(overlay, filtersOn), true);
  assert.equal([].filter((p) => matchesDetailFilters(p, filtersOn)).length, 0);
});

test("clearing the detail filters preserves the basic search exactly", () => {
  const params = basicSearchParams({
    name: "Nguyen", npi: "1234567890", zip: "93940", city: "Salinas", specialty: "Counselor",
  });
  assert.equal(params.get("name"), "Nguyen");
  assert.equal(params.get("npi"), "1234567890");
  assert.equal(params.get("zip"), "93940");
  assert.equal(params.get("city"), "Salinas");
  assert.equal(params.get("specialty"), "Counselor");
  for (const key of ["insurance", "language", "modality", "fee_min", "fee_max", "telehealth", "availability", "page"]) {
    assert.equal(params.has(key), false, `${key} must be dropped`);
  }
  assert.equal(basicSearchParams({}).toString(), "");
  assert.equal(basicSearchParams().toString(), "");
});

test("the directory page wires the three detail-filter modes", async () => {
  const page = await read("src/app/therapists/page.tsx");
  assert.match(page, /detailFilterMode\(overlays, detailFilters\)/);
  // Filtering happens only in applied mode; unavailable never empties the list.
  assert.match(page, /if \(detailMode === "applied"\)/);
  assert.doesNotMatch(page, /: \[\];/);
  // The lookup-failure copy replaces the false zero and cites no claimed counts.
  assert.match(page, /Detail filters are unavailable right now/);
  assert.match(page, /detailMode === "unavailable"/);
  // The claimed-counts banner renders only when the counts are real.
  assert.match(page, /detailMode === "applied" && \(/);
  // The genuine-zero copy and its escape link stay.
  assert.match(page, /No claimed profiles match these detail filters/);
  assert.match(page, /Clear the detail filters and keep this search/);
  assert.match(page, /basicSearchParams\(\{ name: nameQuery, npi: npiInput, zip: zipPrefix, city, specialty \}\)/);
});

test("zero results of any kind show the neutral help block, untracked", async () => {
  const page = await read("src/app/therapists/page.tsx");
  const start = page.indexOf('id="no-results-help"');
  assert.ok(start > 0, "help block heading exists");
  const block = page.slice(page.lastIndexOf("<section", start), page.indexOf("</section>", start));
  assert.match(block, /findtreatment\.gov/);
  assert.match(block, /county behavioral health/i);
  assert.match(block, /href="tel:988"/);
  // No tracking, click handlers, or commercial destinations in the block.
  assert.doesNotMatch(block, /onClick|track|analytics|umami/i);
  assert.doesNotMatch(block, /psychologytoday|zocdoc|betterhelp|talkspace/i);
});

test("fallback links are real focusable anchors with full-size targets", async () => {
  const page = await read("src/app/therapists/page.tsx");
  // Keyboard focus: every fallback action is a genuine anchor (focusable
  // in tab order) with the page's 44px minimum target height.
  assert.match(page, /<Link href=\{clearDetailLink\(\)\} className="inline-flex min-h-\[44px\] items-center underline">/);
  assert.match(page, /href="https:\/\/findtreatment\.gov"[^>]*min-h-\[44px\]/);
  assert.match(page, /href="tel:988"[^>]*min-h-\[44px\]/);
});
