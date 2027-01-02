import { isValidWorkEmail } from "./facilitiesCore.mjs";

import { cleanLicenseNumber, PROFILE_SLUG } from "./professionalCore.mjs";
import { canonicalizeCity } from "./caCities.mjs";

export const SPECIALTIES = [
  { prefix: "101Y", query: "Counselor", label: "Counselor" },
  { prefix: "1041", query: "Social Worker", label: "Social Worker" },
  { prefix: "103T", query: "Psychologist", label: "Psychologist" },
  { prefix: "106H", query: "Marriage & Family Therapist", label: "Marriage & Family Therapist" },
];

export const PRICES = [
  { name: "Free basic listing", price: "Free", annual: null, paid: false },
  { name: "Profile administration for claimed, license-verified listings", price: "$15/mo", annual: "$150/yr", paid: true },
];

export const REGISTRY_URL = "https://npiregistry.cms.hhs.gov";
export const LICENSE_NOTE = "Listing data is shown as reported to the national provider registry and has not been independently verified. Every claim is reviewed before a listing is marked claimed. Associate (pre-licensed) listings can only be claimed with a full license number as proof of licensure; other claims may be approved after manual review without a license number, so a claimed listing is not by itself proof that licensure was verified.";

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function therapistPath(slug) {
  return `/therapists/${slug}`;
}

export function normalizeProvider(row) {
  const enumeration = row.enumeration_type;
  if (enumeration !== "NPI-1" || !/^\d{10}$/.test(String(row.number))) return null;
  const address = row.addresses?.find(a => a.address_purpose === "LOCATION" && a.state === "CA" && clean(a.city));
  const first = clean(row.basic?.first_name);
  const last = clean(row.basic?.last_name);
  if (!address || !first || !last) return null;

  const eligibleTaxonomies = (row.taxonomies ?? []).filter(t =>
    /^[A-Z0-9]{9}X$/.test(clean(t.code)) &&
    !clean(t.code).includes("A0400") &&
    !/addiction|substance[ -]use|drug abuse/i.test(clean(t.desc)) &&
    SPECIALTIES.some(({ prefix }) => clean(t.code).startsWith(prefix))
  );
  const specialties = SPECIALTIES.filter(({ prefix }) => eligibleTaxonomies.some(t =>
    clean(t.code).startsWith(prefix)
  )).map(({ label }) => label);
  if (!specialties.length) return null;

  const name = `${first} ${last}`;
  const npi = String(row.number);
  const base = name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "provider";
  const zip = clean(address.postal_code).replace(/[^0-9]/g, "").slice(0, 5);
  return {
    npi,
    slug: `${base}-${npi}`,
    name,
    credential: clean(row.basic?.credential),
    city: canonicalizeCity(address.city, zip),
    state: "CA",
    zip,
    phone: clean(address.telephone_number),
    specialties,
    registryLicenseNumbers: [...new Set(eligibleTaxonomies.map(t => clean(t.license)).filter(Boolean))].sort(),
    listingSource: "nppes",
  };
}

export function validateClaim(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const allowed = ["slug", "workEmail", "licenseNumber"];
  if (Object.keys(body).some(key => !allowed.includes(key))) return null;
  const slug = clean(body.slug);
  const workEmail = clean(body.workEmail);
  const licenseNumber = cleanLicenseNumber(body.licenseNumber);
  if (Object.hasOwn(body, "licenseNumber") && (licenseNumber.length < 4 || licenseNumber.length > 20)) return null;
  return PROFILE_SLUG.test(slug) && isValidWorkEmail(workEmail) ? { slug, workEmail, licenseNumber } : null;
}

const NAME_CREDENTIAL_TOKENS = new Set([
  "lmft", "lcsw", "lpcc", "lpc", "lcpc", "mft", "msw", "apcc", "amft", "acsw",
  "phd", "psyd", "md", "do", "edd", "dr",
]);

export function nameTokens(value) {
  return clean(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter(Boolean);
}

export function nameQueryTokens(value) {
  return nameTokens(value).filter(token => !NAME_CREDENTIAL_TOKENS.has(token));
}

// Scores how well a provider name matches a free-text name query.
// Returns -1 when the query has name tokens and none match, 0 when the
// query carries no name tokens at all (empty input), and 1 to 4 for a
// match, higher is a closer match. Every query token must prefix-match a
// distinct name token, so partial names and swapped name order still hit.
export function nameMatchScore(providerName, query) {
  if (!nameTokens(query).length) return 0;
  const wanted = nameQueryTokens(query);
  if (!wanted.length) return -1;
  const actual = nameTokens(providerName);
  if (!actual.length) return -1;
  const used = new Set();
  for (const token of wanted) {
    const hit = actual.findIndex((candidate, index) => !used.has(index) && candidate.startsWith(token));
    if (hit === -1) return -1;
    used.add(hit);
  }
  const joinedQuery = wanted.join(" ");
  const joinedName = actual.join(" ");
  if (joinedName === joinedQuery) return 4;
  if (joinedName.startsWith(joinedQuery)) return 3;
  if (wanted.length === 1 && actual[actual.length - 1].startsWith(wanted[0])) return 3;
  if (joinedName.includes(joinedQuery)) return 2;
  return 1;
}

export function matchesName(providerName, query) {
  return nameMatchScore(providerName, query) >= 0;
}

// A ZIP filter only activates at 3 or more digits; 3 and 4 digit input
// prefix-matches the registry ZIP, which works as an area search.
export function activeZipPrefix(value) {
  const digits = clean(value).replace(/[^0-9]/g, "").slice(0, 5);
  return digits.length >= 3 ? digits : "";
}

// An NPI search activates only on a full 10 digit number. Non-digit
// characters are stripped first, so 168-902-4218 and 168 902 4218 both
// count. Anything shorter or longer is not an NPI query and returns "".
export function normalizeNpiQuery(value) {
  const digits = clean(value).replace(/[^0-9]/g, "");
  return digits.length === 10 ? digits : "";
}

// Exact match on the provider's registry NPI field. Partial numbers
// never match, so a 9 digit input cannot return a near miss.
export function matchesNpi(providerNpi, query) {
  const wanted = normalizeNpiQuery(query);
  return wanted !== "" && clean(providerNpi) === wanted;
}
