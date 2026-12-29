import { registryProviders, type Therapist } from "@/lib/therapists";
import { isCanonicalCaliforniaCity } from "@/lib/caCities.mjs";

// City landing pages for the therapist directory.
//
// Until now the directory had exactly one indexable landing page
// (/therapists) plus individual provider profiles: every "therapist in
// <city>" question reached a query-string search result, so no citable
// city page existed for search engines or AI answer engines to point to.
// These helpers back the /therapists/cities/[city] pages from the same
// registry snapshot and the same canonical-city rule the hub search uses,
// so a city page's counts always agree with the hub's city filter.

export const CITY_PAGE_MIN_LISTINGS = 100;

export interface CityDirectoryEntry {
  name: string;
  slug: string;
  count: number;
  providers: Therapist[];
  credentialCounts: { label: string; count: number }[];
}

export function citySlug(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function cityPath(name: string): string {
  return `/therapists/cities/${citySlug(name)}`;
}

let cache: Map<string, CityDirectoryEntry> | null = null;

function buildIndex(): Map<string, CityDirectoryEntry> {
  if (cache) return cache;
  const byCity = new Map<string, Therapist[]>();
  for (const provider of registryProviders) {
    if (!isCanonicalCaliforniaCity(provider.city)) continue;
    const list = byCity.get(provider.city);
    if (list) list.push(provider);
    else byCity.set(provider.city, [provider]);
  }
  cache = new Map();
  for (const [name, providers] of byCity) {
    const credentialCounts = new Map<string, number>();
    for (const provider of providers) {
      for (const label of provider.specialties) {
        credentialCounts.set(label, (credentialCounts.get(label) ?? 0) + 1);
      }
    }
    const slug = citySlug(name);
    cache.set(slug, {
      name,
      slug,
      count: providers.length,
      providers,
      credentialCounts: [...credentialCounts.entries()]
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
    });
  }
  return cache;
}

export function getCityEntry(slug: string): CityDirectoryEntry | undefined {
  return buildIndex().get(slug);
}

/** Cities with enough listings to carry a landing page, largest first. */
export function cityPageEntries(): CityDirectoryEntry[] {
  return [...buildIndex().values()]
    .filter(entry => entry.count >= CITY_PAGE_MIN_LISTINGS)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
