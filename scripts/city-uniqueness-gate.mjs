// Build-time uniqueness gate for the kept therapist city pages.
//
// Reads the prerendered HTML for every city on the keep list
// (src/lib/cityKeepList.mjs) from the Next.js build output and fails
// when any two kept pages share more than 50% of their normalized prose
// 8-grams, or when any kept page draws less than 40% of its visible
// words from its own data blocks. The method is the 2026-12-28
// legitimacy audit's, automated in scripts/lib/cityUniqueness.mjs.
//
// Usage: node scripts/city-uniqueness-gate.mjs [--dir <cities-html-dir>]
// Default dir: .next/server/app/therapists/cities

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CITY_KEEP_LIST } from "../src/lib/cityKeepList.mjs";
import { measurePages } from "./lib/cityUniqueness.mjs";

function citySlug(name) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const args = process.argv.slice(2);
const dirFlag = args.indexOf("--dir");
const dir = dirFlag >= 0 ? args[dirFlag + 1] : ".next/server/app/therapists/cities";

const pages = [];
const missing = [];
for (const entry of CITY_KEEP_LIST) {
  const slug = citySlug(entry.name);
  const file = join(dir, `${slug}.html`);
  if (!existsSync(file)) missing.push(slug);
  else pages.push({ slug, html: readFileSync(file, "utf8") });
}
if (missing.length) {
  console.error(`city-uniqueness-gate: missing prerendered pages for kept cities: ${missing.join(", ")}`);
  process.exit(1);
}

const cityNames = CITY_KEEP_LIST.flatMap(entry =>
  entry.displayName ? [entry.name, entry.displayName] : [entry.name],
);
const result = measurePages(pages, cityNames);
for (const page of result.pages) {
  console.log(
    `${page.slug}: ${page.totalWords} words, own-data ${(page.ownDataShare * 100).toFixed(1)}%, ${page.proseGrams} prose 8-grams`,
  );
}
if (result.worstPair.pair) {
  console.log(
    `worst pair: ${result.worstPair.pair[0]} vs ${result.worstPair.pair[1]} at ${(result.worstPair.share * 100).toFixed(1)}% shared prose 8-grams (Jaccard); containment ${(result.worstPair.containment * 100).toFixed(1)}%`,
  );
}
if (!result.pass) {
  for (const failure of result.failures) console.error(`city-uniqueness-gate: FAIL ${failure}`);
  process.exit(1);
}
console.log(`city-uniqueness-gate: PASS for ${result.pages.length} kept city pages`);
