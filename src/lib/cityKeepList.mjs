// The kept therapist city pages: the only California cities with an
// indexable /therapists/cities/[city] landing page.
//
// This list is explicit data, not a threshold rule, because a page has to
// earn its place on two independent facts, both measured 2026-12-28 (see
// the legitimacy audit that scoped this rework):
//
//   1. Search demand: the city's head keyword cluster ("therapist in X"
//      and its close variants) draws at least 140 average monthly US
//      searches in DataForSEO's Google Ads data.
//   2. Registry depth: at least 900 listings in the snapshot, enough for
//      the page's composition, ZIP, and license blocks to be built from
//      that city's own data.
//
// `listings` and `headVolume` below are the recorded 2026-12-28 values
// from that pull (listings counted from the registry snapshot, volume
// from DataForSEO); they document why each city is here and are not read
// at runtime. Cities below the line stay on the noindex on-demand render.
// A future keyword pass updates this list by editing it, never by
// loosening a magic number.
//
// Ventura: the registry's canonical name is "San Buenaventura (Ventura)",
// but the demand sits under "Ventura" (320/mo; the canonical name itself
// has no measured volume), so the page is titled for "Ventura" with the
// canonical name noted on the page.

export const CITY_KEEP_LIST = [
  { name: "Los Angeles", listings: 22491, headVolume: 1900 },
  { name: "San Diego", listings: 10758, headVolume: 1900 },
  { name: "San Francisco", listings: 9097, headVolume: 1300 },
  { name: "Bakersfield", listings: 1687, headVolume: 1300 },
  { name: "Fresno", listings: 4094, headVolume: 1000 },
  { name: "Sacramento", listings: 5538, headVolume: 880 },
  { name: "San Jose", listings: 4976, headVolume: 720 },
  { name: "Santa Barbara", listings: 1739, headVolume: 590 },
  { name: "Long Beach", listings: 3285, headVolume: 480 },
  { name: "Redding", listings: 1033, headVolume: 480 },
  { name: "Visalia", listings: 960, headVolume: 480 },
  { name: "Riverside", listings: 2579, headVolume: 390 },
  { name: "Santa Rosa", listings: 1849, headVolume: 390 },
  { name: "Santa Cruz", listings: 1603, headVolume: 390 },
  { name: "San Luis Obispo", listings: 1368, headVolume: 390 },
  { name: "Modesto", listings: 1165, headVolume: 390 },
  { name: "Oakland", listings: 6346, headVolume: 320 },
  { name: "Berkeley", listings: 1753, headVolume: 320 },
  { name: "Roseville", listings: 1063, headVolume: 320 },
  { name: "San Buenaventura (Ventura)", displayName: "Ventura", listings: 1053, headVolume: 320 },
  { name: "Irvine", listings: 998, headVolume: 320 },
  { name: "Santa Clarita", listings: 948, headVolume: 320 },
  { name: "Pasadena", listings: 2717, headVolume: 260 },
  { name: "Stockton", listings: 1652, headVolume: 260 },
  { name: "Santa Monica", listings: 1329, headVolume: 260 },
  { name: "Santa Ana", listings: 2581, headVolume: 210 },
  { name: "Torrance", listings: 1208, headVolume: 170 },
  { name: "Salinas", listings: 1078, headVolume: 170 },
  { name: "San Bernardino", listings: 1556, headVolume: 140 },
  { name: "Fairfield", listings: 962, headVolume: 140 },
  { name: "San Mateo", listings: 948, headVolume: 140 },
  { name: "Chula Vista", listings: 913, headVolume: 140 },
];

export const CITY_KEEP_BY_NAME = new Map(CITY_KEEP_LIST.map(entry => [entry.name, entry]));
