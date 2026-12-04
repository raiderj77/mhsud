// Canonical California city resolution for directory listings.
//
// Registry sources (NPPES for therapists, SAMHSA for facilities) carry
// mailing localities: neighborhood names like Van Nuys, misspellings,
// abbreviations, and the occasional street fragment. The directories may
// only facet on real California cities and towns, so every stated city is
// resolved here against the US Census Bureau place list in
// caCitiesData.mjs (incorporated places plus census-designated places):
//
//   1. A stated name that matches a Census place (exactly, or through
//      punctuation, spacing, abbreviation, or a known alias) resolves to
//      that place, unless the listing ZIP provably sits outside the
//      place's own area (a neighborhood name that is also a place
//      elsewhere in California, such as Brentwood in Los Angeles), in
//      which case the ZIP decides.
//   2. Any other stated name resolves to the Census place with the
//      largest land overlap for the listing ZIP (2020 ZCTA relationship).
//   3. If neither resolves, the cleaned stated city is kept as is. A
//      listing is never dropped over its city value.

import { CA_CITY_ALIASES, CA_PLACE_NAMES, CA_ZIP_PLACES, CA_ZIP3_PLACES } from "./caCitiesData.mjs";

const ABBREVIATIONS = {
  mt: "mount", ft: "fort", st: "saint", ste: "sainte", pt: "point",
  bch: "beach", vlg: "village", hgts: "heights", spgs: "springs",
  sta: "santa", rcho: "rancho", cyn: "canyon", mtn: "mountain",
  n: "north", s: "south", e: "east", w: "west", trl: "trail",
};

function stripAccents(value) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
}

function cityKey(value) {
  const cleaned = stripAccents(String(value ?? "")).toLowerCase().replace(/&/g, " and ");
  return cleaned
    .replace(/[^a-z0-9 ]/g, " ")
    .split(" ")
    .filter(Boolean)
    .map(token => ABBREVIATIONS[token] ?? token)
    .join(" ");
}

function keyVariants(key) {
  const variants = new Set([key]);
  if (key.startsWith("the ")) variants.add(key.slice(4));
  for (const variant of [...variants]) {
    if (variant.startsWith("city of ")) variants.add(variant.slice(8));
    if (variant.endsWith(" city")) variants.add(variant.slice(0, -5));
    if (variant.startsWith("mount ")) variants.add("mountain " + variant.slice(6));
    if (variant.startsWith("mountain ")) variants.add("mount " + variant.slice(9));
  }
  variants.add(key.replace(/ /g, ""));
  return variants;
}

const canonicalByKey = new Map();
for (const name of CA_PLACE_NAMES) {
  for (const variant of keyVariants(cityKey(name))) {
    if (!canonicalByKey.has(variant)) canonicalByKey.set(variant, name);
  }
}

const homePrefixes = new Map();
for (const [zip, places] of Object.entries(CA_ZIP_PLACES)) {
  for (const place of places) {
    if (!homePrefixes.has(place)) homePrefixes.set(place, new Set());
    homePrefixes.get(place).add(zip.slice(0, 3));
  }
}

export function cleanCityName(value) {
  return String(value ?? "")
    .trim()
    .replace(/^[^A-Za-z0-9]+/, "")
    .replace(/\s+/g, " ")
    .replace(/,?\s+Ca$/, "")
    .replace(/,$/, "")
    .trim();
}

function matchByName(cleaned) {
  const key = cityKey(cleaned);
  for (const variant of keyVariants(key)) {
    const hit = canonicalByKey.get(variant);
    if (hit) return hit;
  }
  return CA_CITY_ALIASES[key] ?? null;
}

function zipContradicts(zip, place) {
  const places = CA_ZIP_PLACES[zip];
  if (!places) return false;
  if (places.includes(place)) return false;
  const prefixes = homePrefixes.get(place);
  return !(prefixes && prefixes.has(zip.slice(0, 3)));
}

// Resolves a stated city plus ZIP to the canonical Census place name.
// Returns the cleaned stated city when nothing resolves, so callers keep
// the listing rather than dropping it.
export function canonicalizeCity(city, zip) {
  const cleaned = cleanCityName(city);
  const zipDigits = String(zip ?? "").replace(/[^0-9]/g, "").slice(0, 5);
  if (cleaned) {
    const matched = matchByName(cleaned);
    if (matched) {
      if (zipDigits && zipContradicts(zipDigits, matched)) {
        const dominant = CA_ZIP_PLACES[zipDigits]?.[0];
        if (dominant && dominant !== matched) return dominant;
      }
      return matched;
    }
  }
  const dominant = zipDigits ? CA_ZIP_PLACES[zipDigits]?.[0] : undefined;
  if (dominant) return dominant;
  // ZIPs with no ZCTA of their own (PO box and unique ZIPs) fall back to
  // the dominant place of their 3-digit sectional area, same Census source.
  const sectional = zipDigits ? CA_ZIP3_PLACES[zipDigits.slice(0, 3)] : undefined;
  if (sectional) return sectional;
  // Registry exports state city names in all caps; keep the historical
  // title casing for anything that stays unresolved.
  if (cleaned && cleaned === cleaned.toUpperCase()) {
    return cleaned.toLowerCase().replace(/\b[a-z]/g, letter => letter.toUpperCase());
  }
  return cleaned;
}

const CA_PLACE_NAME_SET = new Set(CA_PLACE_NAMES);

// True when a city string is one of the canonical California place names
// this module recognizes. Registry records sometimes carry a non-California
// or misspelled city (a clinician's mailing city, for example); such values
// must not be offered as California city filters. The listing itself is
// never dropped, only the filter option.
export function isCanonicalCaliforniaCity(city) {
  return CA_PLACE_NAME_SET.has(city);
}
