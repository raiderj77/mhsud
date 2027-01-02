export const EDITABLE_FIELDS = Object.freeze([
  "phone", "website", "bio", "insurances", "languages", "sessionFee", "telehealth", "acceptingNew",
  "public_email", "show_phone", "show_email", "specialties", "approaches", "populations",
  "years_in_practice", "education", "office_area", "in_person",
  "credential_override", "license_override", "availability_status",
  "modalities", "specialty_fees",
]);
export const LOCKED_FIELDS = Object.freeze([
  "name", "credential", "city", "state", "npi", "slug", "listingSource", "licenseNumber",
]);
export const PROFILE_SLUG = /^[a-z0-9-]{1,250}$/;

export function cleanLicenseNumber(value) {
  return typeof value === "string" ? value.replace(/[^a-z0-9]/gi, "").toUpperCase() : "";
}

export function licenseMatchesCredential(credential, licenseNumber) {
  const number = cleanLicenseNumber(licenseNumber);
  return number.length >= 4 && typeof credential === "string" &&
    credential.toUpperCase().split(/[^A-Z0-9]+/).includes(number);
}

// Associate (pre-licensure) registrations in California carry one of these
// prefixes. A full license number never starts with one of them.
export const ASSOCIATE_LICENSE_PREFIXES = Object.freeze(["ASW", "AMFT", "APCC", "ACSW"]);

const ASSOCIATE_CREDENTIAL_WORDS = new Set(["ASSOCIATE", "INTERN", "TRAINEE"]);

/** True when a license or registration string is an associate registration, bare or fused with its number. */
export function isAssociateRegistration(value) {
  const cleaned = cleanLicenseNumber(value);
  if (!cleaned) return false;
  return ASSOCIATE_LICENSE_PREFIXES.some(prefix =>
    cleaned === prefix ||
    (cleaned.startsWith(prefix) && /^[0-9]+$/.test(cleaned.slice(prefix.length))));
}

/** True when a credential string marks an associate, intern, or trainee. */
export function isAssociateCredential(credential) {
  if (typeof credential !== "string") return false;
  return credential.toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean)
    .some(token => ASSOCIATE_CREDENTIAL_WORDS.has(token) || token.endsWith("INTERN") || isAssociateRegistration(token));
}

/**
 * True when a registry license field marks an associate registration, in any
 * shape the registry carries: a prefixed number, or a word form such as
 * "MFT INTERN# 71434", "MFTINTERN71434", "TRAINEE", or "ASSOCIATE".
 */
export function isAssociateLicenseField(value) {
  if (isAssociateRegistration(value)) return true;
  if (typeof value !== "string") return false;
  const cleaned = cleanLicenseNumber(value);
  return cleaned.includes("INTERN") || cleaned.includes("TRAINEE") || cleaned.includes("ASSOCIATE");
}

/**
 * Classifies a directory listing as associate-level from its registry record.
 * The weekly licensure job flips a listing out of associate status by updating
 * the record's credential and registryLicenseNumbers once the provider is licensed.
 * @param {{credential?: unknown, registryLicenseNumbers?: unknown}} listing
 */
export function isAssociateListing(listing) {
  if (!listing || typeof listing !== "object") return false;
  if (isAssociateCredential(listing.credential)) return true;
  const numbers = Array.isArray(listing.registryLicenseNumbers) ? listing.registryLicenseNumbers : [];
  return numbers.some(isAssociateLicenseField);
}

/** Returns the cleaned full license number when it works as licensure proof, else an empty string. */
export function validateLicensureProof(value) {
  const number = cleanLicenseNumber(value);
  return number.length >= 4 && number.length <= 20 && !isAssociateLicenseField(number) ? number : "";
}

/**
 * Claim gate: associate listings may be claimed only with a full license number
 * supplied as proof. Non-associate listings keep the legacy optional behavior.
 * @param {{credential?: unknown, registryLicenseNumbers?: unknown}} listing
 * @param {unknown} licenseNumber the cleaned license number from validateClaim
 */
export function evaluateClaimGate(listing, licenseNumber) {
  if (!isAssociateListing(listing)) return { associate: false, licensureProofNumber: "" };
  const licensureProofNumber = validateLicensureProof(licenseNumber);
  return licensureProofNumber
    ? { associate: true, licensureProofNumber }
    : { associate: true, licensureProofNumber: "", error: "associate_proof_required" };
}

function boundedText(value, max, pattern) {
  if (typeof value !== "string") return null;
  const text = value.trim();
  return text.length <= max && pattern.test(text) ? text : null;
}

function boundedList(value, max) {
  if (!Array.isArray(value) || value.length > 12) return null;
  const list = Array.from(value, item => boundedText(item, max, /./s));
  return list.every(Boolean) ? list : null;
}

function website(value) {
  if (typeof value !== "string" || value.length > 200) return null;
  try {
    return new URL(value).protocol === "https:" ? value.trim() : null;
  } catch {
    return null;
  }
}

/**
 * The canonical specialty/modality list: the single source of truth for the
 * therapy approaches a claimed provider can list. Owners pick from this list
 * only (no free text), and per-specialty fees key off the same ids. An entry's
 * articleSlug names its explainer page at /therapists/specialties/<slug>;
 * null means no explainer exists yet, and the specialty then renders as
 * plain text, never a dead link. Add entries here and every surface follows.
 */
export const MODALITIES = Object.freeze([
  { id: "emdr", name: "EMDR", articleSlug: "emdr" },
  { id: "act", name: "ACT", articleSlug: "act" },
  { id: "dbt", name: "DBT", articleSlug: "dbt" },
  { id: "cbt", name: "CBT", articleSlug: "cbt" },
  { id: "trauma-focused-cbt", name: "Trauma-Focused CBT", articleSlug: null },
  { id: "erp", name: "ERP (Exposure Therapy)", articleSlug: null },
  { id: "motivational-interviewing", name: "Motivational Interviewing", articleSlug: null },
  { id: "solution-focused-brief-therapy", name: "Solution-Focused Brief Therapy", articleSlug: null },
  { id: "psychodynamic-therapy", name: "Psychodynamic Therapy", articleSlug: null },
  { id: "humanistic-therapy", name: "Humanistic Therapy", articleSlug: null },
  { id: "family-systems-therapy", name: "Family Systems Therapy", articleSlug: null },
  { id: "gottman-method", name: "Gottman Method", articleSlug: null },
  { id: "play-therapy", name: "Play Therapy", articleSlug: null },
  { id: "art-therapy", name: "Art Therapy", articleSlug: null },
  { id: "mindfulness-based-therapy", name: "Mindfulness-Based Therapy", articleSlug: null },
  { id: "somatic-therapy", name: "Somatic Therapy", articleSlug: null },
]);

const MODALITY_BY_ID = new Map(MODALITIES.map(modality => [modality.id, modality]));

/** @param {unknown} id */
export function modalityById(id) {
  return typeof id === "string" ? MODALITY_BY_ID.get(id) ?? null : null;
}

/** The explainer page path for a modality, or null when it has no page yet. */
export function modalityHref(modality) {
  return modality?.articleSlug ? `/therapists/specialties/${modality.articleSlug}` : null;
}

function validateModalities(value) {
  if (!Array.isArray(value) || value.length > MODALITIES.length) return null;
  const seen = new Set();
  const result = [];
  for (const item of value) {
    if (typeof item !== "string" || !MODALITY_BY_ID.has(item)) return null;
    if (!seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }
  return result;
}

function validateSpecialtyFees(value) {
  if (!Array.isArray(value) || value.length > MODALITIES.length) return null;
  const seen = new Set();
  const result = [];
  for (const row of value) {
    if (!row || typeof row !== "object" || Array.isArray(row)) return null;
    if (typeof row.modality !== "string" || !MODALITY_BY_ID.has(row.modality)) return null;
    if (seen.has(row.modality)) return null;
    if (typeof row.amount !== "number" || !Number.isFinite(row.amount) ||
        row.amount <= 0 || row.amount > 10000 ||
        Math.abs(row.amount * 100 - Math.round(row.amount * 100)) > 1e-9) return null;
    const note = row.note === undefined ? "" : boundedText(row.note, 80, /^[^<]*$/);
    if (note === null) return null;
    seen.add(row.modality);
    result.push({ modality: row.modality, amount: Math.round(row.amount * 100) / 100, note });
  }
  return result;
}

/** "$150" for whole dollars, "$150.50" when cents are present. */
export function formatFeeAmount(amount) {
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}

/**
 * The owner's chosen specialties, shaped for display: canonical names, with
 * an explainer link only for modalities that have a page. Unknown ids (none
 * should survive validation) are skipped rather than rendered raw.
 * @param {{modalities?: string[] | null} | null} profile
 */
export function modalityDisplay(profile) {
  const ids = Array.isArray(profile?.modalities) ? profile.modalities : [];
  return ids.flatMap(id => {
    const modality = modalityById(id);
    return modality ? [{ id: modality.id, name: modality.name, href: modalityHref(modality) }] : [];
  });
}

/**
 * The owner's per-specialty fee rows, shaped for display. When this returns
 * a non-empty list it replaces the legacy single session fee on the public
 * profile; an empty list means the legacy fee display applies unchanged.
 * @param {{specialty_fees?: {modality: string, amount: number, note: string}[] | null} | null} profile
 */
export function specialtyFeeDisplay(profile) {
  const rows = Array.isArray(profile?.specialty_fees) ? profile.specialty_fees : [];
  return rows.flatMap(row => {
    const modality = modalityById(row?.modality);
    if (!modality || typeof row.amount !== "number") return [];
    return [{
      modalityId: modality.id,
      name: modality.name,
      href: modalityHref(modality),
      amount: row.amount,
      amountLabel: formatFeeAmount(row.amount),
      note: typeof row.note === "string" ? row.note : "",
    }];
  });
}

export const AVAILABILITY_STATUSES = Object.freeze(["accepting", "waitlist", "not_accepting"]);
export const AVAILABILITY_LABELS = Object.freeze({
  accepting: "Accepting new patients",
  waitlist: "Waitlist",
  not_accepting: "Not accepting new patients",
});

const validators = {
  public_email: value => boundedText(value, 254, /^(?:[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})?$/i),
  show_phone: value => typeof value === "boolean" ? value : null,
  show_email: value => typeof value === "boolean" ? value : null,
  in_person: value => typeof value === "boolean" ? value : null,
  specialties: value => boundedList(value, 60),
  approaches: value => boundedList(value, 60),
  populations: value => boundedList(value, 60),
  years_in_practice: value => value === "" ? "" :
    Number.isInteger(value) && value >= 0 && value <= 100 ? value : null,
  education: value => boundedText(value, 240, /^[^<]*$/),
  office_area: value => boundedText(value, 120, /^[^<]*$/),
  phone: value => boundedText(value, 32, /^[0-9 +().-]*$/),
  website,
  bio: value => boundedText(value, 1200, /^[^<]*$/),
  insurances: value => boundedList(value, 60),
  languages: value => boundedList(value, 30),
  sessionFee: value => boundedText(value, 60, /(?:)/),
  telehealth: value => typeof value === "boolean" ? value : null,
  acceptingNew: value => typeof value === "boolean" ? value : null,
  credential_override: value => boundedText(value, 80, /^[^<]*$/),
  license_override: value => boundedText(value, 120, /^[^<]*$/),
  availability_status: value => value === "" || AVAILABILITY_STATUSES.includes(value) ? value : null,
  modalities: validateModalities,
  specialty_fees: validateSpecialtyFees,
};

/**
 * @typedef {{slug: string, phone?: string, website?: string, bio?: string, insurances?: string[],
 * languages?: string[], sessionFee?: string, telehealth?: boolean, acceptingNew?: boolean,
 * public_email?: string, show_phone?: boolean, show_email?: boolean, specialties?: string[],
 * approaches?: string[], populations?: string[], years_in_practice?: number | "",
 * education?: string, office_area?: string, in_person?: boolean,
 * credential_override?: string, license_override?: string,
 * availability_status?: "" | "accepting" | "waitlist" | "not_accepting",
 * modalities?: string[],
 * specialty_fees?: {modality: string, amount: number, note: string}[]}} ProfileEdit
 */

/** @param {unknown} body @returns {ProfileEdit | null} */
export function validateProfileEdit(body) {
  if (!body || typeof body !== "object" ||
      ![Object.prototype, null].includes(Object.getPrototypeOf(body)) ||
      !Object.hasOwn(body, "slug") || typeof body.slug !== "string" || !PROFILE_SLUG.test(body.slug)) return null;
  const result = { slug: body.slug };
  for (const key of Reflect.ownKeys(body)) {
    if (key === "slug") continue;
    if (!EDITABLE_FIELDS.includes(key)) return null;
    const value = validators[key](body[key]);
    if (value === null) return null;
    result[key] = value;
  }
  return result;
}

export const PROFILE_EVENTS = /** @type {const} */ (["view", "call_tap", "email_tap", "website_tap", "share_copy"]);

/** @param {{phone: string, show_phone: boolean, public_email: string, show_email: boolean}} profile */
export function visibleContact(profile) {
  const phone = profile.phone.replace(/[^+0-9]/g, "");
  return {
    phone: profile.show_phone && /^\+?[0-9]+$/.test(phone) ? phone : "",
    email: profile.show_email ? profile.public_email : "",
  };
}

/** @param {Parameters<typeof visibleContact>[0] & {photo_path: string, bio: string, specialties: string[], insurances: string[]}} profile */
export function profileStrength(profile) {
  const contact = visibleContact(profile);
  const items = {
    Photo: profile.photo_path,
    Bio: profile.bio,
    Specialties: profile.specialties.length,
    Insurances: profile.insurances.length,
    "Public phone": contact.phone,
    "Public email": contact.email,
  };
  const missing = Object.keys(items).filter(label => !items[label]);
  return { missing, percent: Math.round((1 - missing.length / 6) * 100) };
}

/**
 * Display values for the registry section of a profile. A claimed provider
 * may correct the credential and license lines the registry carries (the
 * registry record itself is never edited): a set override wins, an empty or
 * missing one falls back to the registry values verbatim.
 * @param {{credential?: string, registryLicenseNumbers?: string[]}} provider
 * @param {{credential_override?: string | null, license_override?: string | null} | null} profile
 */
export function registryDisplay(provider, profile) {
  const credentialOverride = typeof profile?.credential_override === "string"
    ? profile.credential_override.trim() : "";
  const licenseOverride = typeof profile?.license_override === "string"
    ? profile.license_override.trim() : "";
  const registryCredential = provider.credential || "";
  const registryLicenseNumbers = (provider.registryLicenseNumbers ?? []).join(", ");
  return {
    credential: credentialOverride || registryCredential,
    licenseNumbers: licenseOverride || registryLicenseNumbers,
    // Source attribution travels with the values: an override is supplied by
    // the clinician, never by the registry, and the registry value stays
    // available alongside it so the two are never confused.
    credentialSource: credentialOverride ? "clinician" : "registry",
    licenseSource: licenseOverride ? "clinician" : "registry",
    registryCredential,
    registryLicenseNumbers,
  };
}

/**
 * The verification receipt for a claimed profile, built only from what the
 * claim record actually holds: the basis stored at decision time says what
 * license evidence the claim carried, and the licensing authority is named
 * only when it is clearly derivable from the displayed credential. Anything
 * else falls back to the generic California line. Unclaimed profiles and
 * claims decided before receipts existed return null and show nothing.
 * @param {{credential?: string, registryLicenseNumbers?: string[]}} provider
 * @param {{license_verified_at?: string | null, verification_basis?: string | null,
 * credential_override?: string | null, license_override?: string | null} | null} profile
 */
export function verificationReceipt(provider, profile) {
  const verifiedAt = profile?.license_verified_at;
  const basis = profile?.verification_basis;
  if (!verifiedAt || !["licensure_proof", "license_number", "manual_review"].includes(basis ?? "")) return null;
  const date = new Date(verifiedAt);
  if (Number.isNaN(date.getTime())) return null;
  const dateLabel = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles", year: "numeric", month: "long", day: "numeric",
  }).format(date);
  const tokens = new Set((provider.credential || "").toUpperCase().split(/[^A-Z0-9]+/));
  const dcaSearch = "https://search.dca.ca.gov/";
  const authority = ["LCSW", "LMFT", "LPCC", "ASW", "AMFT", "APCC", "MFT", "CSW"].some(token => tokens.has(token))
    ? { name: "California Board of Behavioral Sciences", url: dcaSearch, linkLabel: "Check the current license status" }
    : tokens.has("PSYCHOLOGIST") || tokens.has("PSY")
      ? { name: "California Board of Psychology", url: dcaSearch, linkLabel: "Check the current license status" }
      : tokens.has("CADC") || tokens.has("RADT")
        ? { name: "CCAPP Credentialing", url: "https://ccappcredentialing.org/verify-credential/", linkLabel: "Check the current credential status" }
        : null;
  return {
    title: basis === "manual_review" ? "Claim verification" : "License verification",
    basisLine: basis === "licensure_proof"
      ? "A full license number was provided as proof of licensure when this listing was claimed."
      : basis === "license_number"
        ? "A license number was provided with the claim and reviewed when this listing was approved."
        : "This listing was claimed and approved after manual review.",
    // No derivable authority: never claim a records check the legacy
    // receipt does not prove. The line says the authority is not recorded
    // and leaves the DCA search as a check the reader runs themselves.
    sourceLine: authority
      ? `Licensing authority: ${authority.name}`
      : basis === "manual_review"
        ? "No licensing authority check is recorded for this claim."
        : "The licensing authority for this credential is not recorded in this receipt.",
    sourceUrl: authority?.url ?? dcaSearch,
    sourceLinkLabel: authority?.linkLabel ?? "Check the current status in the California DCA license search",
    dateVerb: basis === "manual_review" ? "Approved" : "Verified",
    dateLabel,
    // The weekly re-check exists only for associate-proof claims (the
    // associate licensure check); never print a cadence we do not run.
    cadenceLine: basis === "licensure_proof" ? "License status is re-checked weekly." : null,
    // When the profile shows a clinician-supplied correction, the receipt
    // says plainly that the verification covers the registry record, not
    // the corrected value.
    scopeLine: registryDisplay(provider, profile).credentialSource === "clinician"
      || registryDisplay(provider, profile).licenseSource === "clinician"
      ? "This verification covers the registry record for this listing. A credential or license number labeled as provided by the clinician was supplied by the clinician and is not covered by this verification."
      : null,
  };
}

export const AVAILABILITY_FRESH_DAYS = 90;

/**
 * Availability display with freshness decay, computed at render time (the
 * stored status is never deleted). A set status asserts itself only while
 * its confirmation is at most 90 days old; past that, or with no
 * confirmation on record, the public page shows "Availability not recently
 * confirmed" instead. The dashboard re-confirm refreshes the timestamp.
 * @param {{availability_status?: string | null, accepting_new?: boolean,
 * availability_confirmed_at?: string | null} | null} profile
 * @param {Date} [now]
 */
export function availabilityFreshness(profile, now = new Date()) {
  const label = availabilityDisplay(profile ?? {});
  if (!label) return { state: "none", label: "", confirmedLabel: "" };
  const confirmedAt = Date.parse(profile?.availability_confirmed_at ?? "");
  const fresh = Number.isFinite(confirmedAt) &&
    now.getTime() - confirmedAt <= AVAILABILITY_FRESH_DAYS * 86_400_000;
  if (!fresh) return { state: "stale", label: "Availability not recently confirmed", confirmedLabel: "" };
  const month = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", year: "numeric" })
    .format(new Date(confirmedAt));
  return { state: "fresh", label, confirmedLabel: `Confirmed ${month}` };
}

/** Every fee a profile carries, as numbers: per-specialty rows plus the legacy session fee when it parses. */
export function profileFees(profile) {
  const fees = [];
  for (const row of Array.isArray(profile?.specialty_fees) ? profile.specialty_fees : []) {
    if (typeof row?.amount === "number" && Number.isFinite(row.amount)) fees.push(row.amount);
  }
  const legacy = typeof profile?.session_fee === "string"
    ? /(\d[\d,]*(?:\.\d{1,2})?)/.exec(profile.session_fee) : null;
  if (legacy) fees.push(Number(legacy[1].replaceAll(",", "")));
  return fees;
}

function feeBound(value) {
  if (typeof value !== "string" || value.trim() === "") return null;
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 && amount <= 100000 ? amount : null;
}

/**
 * Detail filters run over claimed-profile overlay data only. Parsing is
 * strict: an unknown modality or availability value means the filter is
 * simply off, never an error and never a silent widening of the search.
 * @param {Record<string, string | undefined>} search
 */
export function parseDetailFilters(search) {
  const text = value => typeof value === "string" ? value.trim().slice(0, 60) : "";
  return {
    insurance: text(search.insurance),
    language: text(search.language),
    modality: typeof search.modality === "string" && modalityById(search.modality) ? search.modality : "",
    feeMin: feeBound(search.fee_min),
    feeMax: feeBound(search.fee_max),
    telehealth: search.telehealth === "1",
    availability: typeof search.availability === "string" && AVAILABILITY_STATUSES.includes(search.availability)
      ? search.availability : "",
  };
}

/** @param {ReturnType<typeof parseDetailFilters>} filters */
export function hasDetailFilters(filters) {
  return Boolean(filters.insurance || filters.language || filters.modality ||
    filters.feeMin !== null || filters.feeMax !== null || filters.telehealth || filters.availability);
}

/**
 * How the directory page may treat the detail filters for one request.
 * The claimed-overlay lookup returns an array on success (possibly
 * empty) and null on failure.
 * - "off": no detail filters were requested.
 * - "applied": the lookup succeeded, so detail filters run over
 *   claimed profiles only, and a zero result is a genuine zero.
 * - "unavailable": the visitor asked for detail filters but the lookup
 *   failed. The page must say the filters are unavailable and show the
 *   unfiltered listings; a failed lookup is never "zero claimed
 *   profiles".
 * @param {unknown[] | null} overlays
 * @param {ReturnType<typeof parseDetailFilters>} filters
 */
export function detailFilterMode(overlays, filters) {
  if (!hasDetailFilters(filters)) return "off";
  return overlays === null ? "unavailable" : "applied";
}

/**
 * The basic-search parameters that survive clearing the detail
 * filters: name, NPI, ZIP, city, and specialty stay exactly as the
 * visitor set them; every detail-filter parameter (insurance,
 * language, modality, fee range, telehealth, availability) and
 * pagination are dropped.
 * @param {{name?: string, npi?: string, zip?: string, city?: string, specialty?: string}} basic
 */
export function basicSearchParams({ name = "", npi = "", zip = "", city = "", specialty = "" } = {}) {
  const params = new URLSearchParams();
  if (name) params.set("name", name);
  if (npi) params.set("npi", npi);
  if (zip) params.set("zip", zip);
  if (city) params.set("city", city);
  if (specialty) params.set("specialty", specialty);
  return params;
}

/**
 * @param {{insurances: string[], languages: string[], modalities: string[],
 * specialty_fees: {amount: number}[], session_fee: string, telehealth: boolean,
 * accepting_new: boolean, availability_status: string | null}} profile
 * @param {ReturnType<typeof parseDetailFilters>} filters
 */
export function matchesDetailFilters(profile, filters) {
  const inList = (list, wanted) => list.some(item => item.toLowerCase() === wanted.toLowerCase());
  if (filters.insurance && !inList(profile.insurances, filters.insurance)) return false;
  if (filters.language && !inList(profile.languages, filters.language)) return false;
  if (filters.modality && !profile.modalities.includes(filters.modality)) return false;
  if (filters.telehealth && !profile.telehealth) return false;
  if (filters.availability) {
    const effective = profile.availability_status ?? (profile.accepting_new ? "accepting" : "");
    if (effective !== filters.availability) return false;
  }
  if (filters.feeMin !== null || filters.feeMax !== null) {
    const low = filters.feeMin ?? 0;
    const high = filters.feeMax ?? Number.POSITIVE_INFINITY;
    if (!profileFees(profile).some(fee => fee >= low && fee <= high)) return false;
  }
  return true;
}

/**
 * The availability line for a claimed profile. The owner's three-state
 * status wins when set; unset keeps the legacy display exactly: the
 * "Accepting new patients" badge when accepting_new is on, nothing when off.
 * @param {{availability_status?: string | null, accepting_new?: boolean}} profile
 */
export function availabilityDisplay(profile) {
  const status = profile?.availability_status;
  if (status === "accepting" || status === "waitlist" || status === "not_accepting") {
    return AVAILABILITY_LABELS[status];
  }
  return profile?.accepting_new ? AVAILABILITY_LABELS.accepting : "";
}
