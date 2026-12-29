import { registryProviders, type Therapist } from "@/lib/therapists";
import { isCanonicalCaliforniaCity } from "@/lib/caCities.mjs";
import { CITY_KEEP_LIST, CITY_KEEP_BY_NAME } from "@/lib/cityKeepList.mjs";
import { CA_CITY_CENTER_POINTS } from "@/lib/caCityGeoData.mjs";
import { CA_PLACE_CENTER_POINTS } from "@/lib/caPlaceGeoData.mjs";

// City landing pages for the therapist directory.
//
// The directory's indexable city pages are exactly the kept cities in
// cityKeepList.mjs: cities that qualified on measured search demand AND
// registry depth in the 2026-12-28 legitimacy audit. Every other city
// still resolves through getCityEntry (the hub search links there, and a
// direct URL renders on demand), but it renders noindex and is kept out
// of the sitemap and the hub's city-page list.
//
// Everything on a kept page is computed from the same registry snapshot
// and the same canonical-city rule the hub search uses, so a city page's
// counts always agree with the hub's city filter. Each kept page carries
// that city's own composition, ZIP structure, license coverage, and a
// provider sample, and a CI uniqueness gate (scripts/city-uniqueness-
// gate.mjs) fails the build if two kept pages drift back toward being
// the same page with the names swapped.

export interface CityCountRow {
  label: string;
  count: number;
  /** Share of the city's listings, 0 to 100, one decimal. */
  pct: number;
  /** Same share computed statewide, for the comparison lines. */
  statePct: number;
  /** Credential rows only: share of the group's listings carrying a license number. */
  licensePct?: number;
}

export interface CityDirectoryEntry {
  name: string;
  /** Name the page is titled for; differs from `name` only for Ventura. */
  displayName: string;
  slug: string;
  /** True when this city has an indexable landing page (the keep list). */
  kept: boolean;
  count: number;
  providers: Therapist[];
  /** The 4 NPPES taxonomy labels, counted from `specialties`. */
  providerTypeCounts: CityCountRow[];
  /** Listings naming any credential text in the registry. */
  credentialedCount: number;
  /** Recognized credential groups named on the city's listings. */
  credentialCounts: CityCountRow[];
  /** Per provider type: its most-named credentials and coverage rates. */
  typeFacts: {
    label: string;
    topCredential: string | null;
    topCredentials: string[];
    credentialedPct: number;
    licensePct: number;
    /** The type's busiest ZIP and that ZIP's share of the type's listings. */
    topZip: string | null;
    topZipShare: number;
    zipCount: number;
  }[];
  /** Nearest other listing-bearing places, for the surrounding-area prose. */
  surroundings: { name: string; count: number; miles: number; topType: string | null }[];
  /** 1-based rank by listing count among the kept cities. */
  rankAmongKept: number;
  /** 1-based rank by license coverage among the kept cities. */
  licenseRankAmongKept: number;
  /** This city's share of all indexed California listings, 0 to 100. */
  stateShare: number;
  zipCounts: { zip: string; count: number }[];
  license: {
    withNumber: number;
    pct: number;
    statePct: number;
    /** statePct: that prefix's share of licensed listings statewide. */
    byPrefix: { prefix: string; count: number; statePct: number }[];
  };
  sampleProviders: Therapist[];
  neighbors: { name: string; displayName: string; slug: string; count: number; miles: number }[];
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

function displayNameFor(name: string): string {
  return CITY_KEEP_BY_NAME.get(name)?.displayName ?? name;
}

// Credential groups: the registry's credential field is free text
// ("MA, LMFT", "PH.D.", "L.C.S.W."). Groups are formed by punctuation and
// case normalization only, then restricted to a recognized set of
// license and degree abbreviations, so a group always means exactly what
// the registry printed. A listing naming two credentials counts under
// both, and the page labels the block that way. Unrecognized text still
// counts toward `credentialedCount`; it is simply not grouped.
const CREDENTIAL_LABELS: Record<string, string> = {
  LCSW: "LCSW", LMFT: "LMFT", PHD: "PhD", PSYD: "PsyD", MFT: "MFT",
  MSW: "MSW", AMFT: "AMFT", ASW: "ASW", ACSW: "ACSW", LPCC: "LPCC",
  APCC: "APCC", MFTI: "MFTI", PPS: "PPS", PPSC: "PPSC", LEP: "LEP",
  LPC: "LPC", LMHC: "LMHC", LMSW: "LMSW", LICSW: "LICSW", BCBA: "BCBA",
  RN: "RN", MD: "MD", EDD: "EdD", MED: "MEd", MA: "MA", MS: "MS",
  BA: "BA", BS: "BS", BSW: "BSW", MPH: "MPH",
};

export function credentialGroupsFor(credential: string): string[] {
  if (!credential) return [];
  const groups = new Set<string>();
  for (const token of credential.split(/[,;/]/)) {
    const key = token.toUpperCase().replace(/[. ]/g, "").trim();
    if (CREDENTIAL_LABELS[key]) groups.add(CREDENTIAL_LABELS[key]);
  }
  return [...groups];
}

function pct(part: number, whole: number): number {
  return whole ? Math.round((part / whole) * 1000) / 10 : 0;
}

function haversineMiles(a: [number, number], b: [number, number]): number {
  const rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad;
  const dLon = (b[1] - a[1]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 3958.8 * Math.asin(Math.sqrt(h));
}

// Deterministic provider sample: claimed listings would lead if claim
// state were part of the build-time snapshot (it lives in Supabase and
// is resolved at request time, so it cannot be, and the sample does not
// pretend otherwise). The spread walks the city's provider types in
// turn, largest first, taking providers in name order inside each type,
// so the sample covers the city's specialties and its alphabet instead
// of reproducing the registry's own sort order.
const SAMPLE_SIZE = 24;

function sampleProviders(providers: Therapist[]): Therapist[] {
  const byType = new Map<string, Therapist[]>();
  for (const provider of providers) {
    const key = provider.specialties[0] ?? "";
    const list = byType.get(key);
    if (list) list.push(provider);
    else byType.set(key, [provider]);
  }
  const groups = [...byType.values()]
    .map(list => list.sort((a, b) => a.name.localeCompare(b.name) || a.slug.localeCompare(b.slug)))
    .sort((a, b) => b.length - a.length || (a[0].specialties[0] ?? "").localeCompare(b[0].specialties[0] ?? ""));
  const sample: Therapist[] = [];
  const seen = new Set<string>();
  let progressed = true;
  while (sample.length < SAMPLE_SIZE && progressed) {
    progressed = false;
    for (const group of groups) {
      const next = group.find(provider => !seen.has(provider.slug));
      if (next) {
        seen.add(next.slug);
        sample.push(next);
        progressed = true;
        if (sample.length >= SAMPLE_SIZE) break;
      }
    }
  }
  return sample;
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

  // Statewide shares, computed over the same indexed population the
  // pages and the hub search draw from.
  const totalListings = [...byCity.values()].reduce((sum, list) => sum + list.length, 0);
  const stateTypeCounts = new Map<string, number>();
  const stateCredentialCounts = new Map<string, number>();
  const statePrefixCounts = new Map<string, number>();
  let stateCredentialed = 0;
  let stateWithLicense = 0;
  for (const list of byCity.values()) {
    for (const provider of list) {
      for (const label of provider.specialties) {
        stateTypeCounts.set(label, (stateTypeCounts.get(label) ?? 0) + 1);
      }
      const groups = credentialGroupsFor(provider.credential);
      if (provider.credential.trim()) stateCredentialed += 1;
      for (const label of groups) {
        stateCredentialCounts.set(label, (stateCredentialCounts.get(label) ?? 0) + 1);
      }
      if (provider.registryLicenseNumbers?.length) {
        stateWithLicense += 1;
        const prefixes = new Set<string>();
        for (const raw of provider.registryLicenseNumbers) {
          const match = /^[A-Za-z]+/.exec(String(raw).trim());
          if (match) prefixes.add(match[0].toUpperCase());
        }
        for (const prefix of prefixes) statePrefixCounts.set(prefix, (statePrefixCounts.get(prefix) ?? 0) + 1);
      }
    }
  }

  cache = new Map();
  for (const [name, providers] of byCity) {
    const count = providers.length;
    const typeCounts = new Map<string, number>();
    const credentialCounts = new Map<string, number>();
    const credentialLicensed = new Map<string, number>();
    const zipCounts = new Map<string, number>();
    const prefixCounts = new Map<string, number>();
    let credentialedCount = 0;
    let withNumber = 0;
    for (const provider of providers) {
      for (const label of provider.specialties) {
        typeCounts.set(label, (typeCounts.get(label) ?? 0) + 1);
      }
      if (provider.credential.trim()) credentialedCount += 1;
      for (const label of credentialGroupsFor(provider.credential)) {
        credentialCounts.set(label, (credentialCounts.get(label) ?? 0) + 1);
        if (provider.registryLicenseNumbers?.length) {
          credentialLicensed.set(label, (credentialLicensed.get(label) ?? 0) + 1);
        }
      }
      const zip = String(provider.zip ?? "").replace(/[^0-9]/g, "").slice(0, 5);
      if (/^[0-9]{5}$/.test(zip)) zipCounts.set(zip, (zipCounts.get(zip) ?? 0) + 1);
      if (provider.registryLicenseNumbers?.length) {
        withNumber += 1;
        const prefixes = new Set<string>();
        for (const raw of provider.registryLicenseNumbers) {
          const match = /^[A-Za-z]+/.exec(String(raw).trim());
          if (match) prefixes.add(match[0].toUpperCase());
        }
        for (const prefix of prefixes) prefixCounts.set(prefix, (prefixCounts.get(prefix) ?? 0) + 1);
      }
    }
    const rows = (counts: Map<string, number>, state: Map<string, number>, whole: number, stateWhole: number) =>
      [...counts.entries()]
        .map(([label, n]) => ({ label, count: n, pct: pct(n, whole), statePct: pct(state.get(label) ?? 0, stateWhole) }))
        .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
    // Cross-tabs per provider type: the credential that type's listings
    // name most often, and how often that type's listings name any
    // credential or carry a license number. Every figure traces to the
    // same snapshot rows the counts above come from.
    const typeFacts = [...typeCounts.keys()].map(label => {
      const ofType = providers.filter(provider => provider.specialties.includes(label));
      const credByType = new Map<string, number>();
      const zipByType = new Map<string, number>();
      let credCount = 0;
      let licCount = 0;
      for (const provider of ofType) {
        if (provider.credential.trim()) credCount += 1;
        if (provider.registryLicenseNumbers?.length) licCount += 1;
        for (const group of credentialGroupsFor(provider.credential)) {
          credByType.set(group, (credByType.get(group) ?? 0) + 1);
        }
        const zip = String(provider.zip ?? "").replace(/[^0-9]/g, "").slice(0, 5);
        if (/^[0-9]{5}$/.test(zip)) zipByType.set(zip, (zipByType.get(zip) ?? 0) + 1);
      }
      const ranked = [...credByType.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
      const topZipEntry = [...zipByType.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
      return {
        label,
        topCredential: ranked[0] ? ranked[0][0] : null,
        topCredentials: ranked.slice(0, 2).map(([label]) => label),
        credentialedPct: pct(credCount, ofType.length),
        licensePct: pct(licCount, ofType.length),
        topZip: topZipEntry ? topZipEntry[0] : null,
        topZipShare: topZipEntry ? pct(topZipEntry[1], ofType.length) : 0,
        zipCount: zipByType.size,
      };
    });
    const slug = citySlug(name);
    cache.set(slug, {
      name,
      displayName: displayNameFor(name),
      slug,
      kept: CITY_KEEP_BY_NAME.has(name),
      count,
      providers,
      providerTypeCounts: rows(typeCounts, stateTypeCounts, count, totalListings),
      credentialedCount,
      credentialCounts: rows(credentialCounts, stateCredentialCounts, credentialedCount, stateCredentialed).map(
        row => ({ ...row, licensePct: pct(credentialLicensed.get(row.label) ?? 0, row.count) }),
      ),
      typeFacts,
      zipCounts: [...zipCounts.entries()]
        .map(([zip, n]) => ({ zip, count: n }))
        .sort((a, b) => b.count - a.count || a.zip.localeCompare(b.zip)),
      license: {
        withNumber,
        pct: pct(withNumber, count),
        statePct: pct(stateWithLicense, totalListings),
        byPrefix: [...prefixCounts.entries()]
          .map(([prefix, n]) => ({
            prefix,
            count: n,
            statePct: pct(statePrefixCounts.get(prefix) ?? 0, stateWithLicense),
          }))
          .sort((a, b) => b.count - a.count || a.prefix.localeCompare(b.prefix)),
      },
      sampleProviders: sampleProviders(providers),
      neighbors: [],
      surroundings: [],
      rankAmongKept: 0,
      licenseRankAmongKept: 0,
      stateShare: pct(count, totalListings),
    });
  }

  // Ranks among the kept cities, by size and by license coverage.
  const keptBySize = [...cache.values()].filter(entry => entry.kept).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  keptBySize.forEach((entry, index) => {
    entry.rankAmongKept = index + 1;
  });
  const keptByLicense = [...keptBySize].sort((a, b) => b.license.pct - a.license.pct || a.name.localeCompare(b.name));
  keptByLicense.forEach((entry, index) => {
    entry.licenseRankAmongKept = index + 1;
  });

  // Surrounding communities: the nearest other canonical places that
  // carry listings, by distance between Census place center points.
  // These are named in the page's prose as geographic context; only
  // kept cities are ever linked (the neighbors block below).
  for (const entry of [...cache.values()].filter(item => item.kept)) {
    const point = CA_PLACE_CENTER_POINTS[entry.name];
    if (!point) continue;
    entry.surroundings = [...cache.values()]
      .filter(other => other.slug !== entry.slug && CA_PLACE_CENTER_POINTS[other.name])
      .map(other => ({
        name: other.name,
        count: other.count,
        miles: Math.max(1, Math.round(haversineMiles(point, CA_PLACE_CENTER_POINTS[other.name]))),
        topType: other.providerTypeCounts[0]?.label ?? null,
      }))
      .sort((a, b) => a.miles - b.miles || a.name.localeCompare(b.name))
      .slice(0, 6);
  }

  // Neighbors: nearest other kept cities by distance between the
  // listing-weighted center points in caCityGeoData.mjs. Only kept
  // cities are linked, so the block never points at a noindex page.
  const keptEntries = [...cache.values()].filter(entry => entry.kept);
  for (const entry of keptEntries) {
    const point = CA_CITY_CENTER_POINTS[entry.name];
    if (!point) continue;
    entry.neighbors = keptEntries
      .filter(other => other.slug !== entry.slug && CA_CITY_CENTER_POINTS[other.name])
      .map(other => ({
        name: other.name,
        displayName: other.displayName,
        slug: other.slug,
        count: other.count,
        miles: Math.max(1, Math.round(haversineMiles(point, CA_CITY_CENTER_POINTS[other.name]))),
      }))
      .sort((a, b) => a.miles - b.miles || a.name.localeCompare(b.name))
      .slice(0, 6);
  }
  return cache;
}

export function getCityEntry(slug: string): CityDirectoryEntry | undefined {
  return buildIndex().get(slug);
}

/** The kept (indexable) city pages, largest first. */
export function cityPageEntries(): CityDirectoryEntry[] {
  return [...buildIndex().values()]
    .filter(entry => entry.kept)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function keptCityNames(): string[] {
  return CITY_KEEP_LIST.map(entry => entry.name);
}
