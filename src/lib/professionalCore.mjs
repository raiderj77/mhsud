export const EDITABLE_FIELDS = Object.freeze([
  "phone", "website", "bio", "insurances", "languages", "sessionFee", "telehealth", "acceptingNew",
  "public_email", "show_phone", "show_email", "specialties", "approaches", "populations",
  "years_in_practice", "education", "office_area", "in_person",
  "credential_override", "license_override", "availability_status",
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
};

/**
 * @typedef {{slug: string, phone?: string, website?: string, bio?: string, insurances?: string[],
 * languages?: string[], sessionFee?: string, telehealth?: boolean, acceptingNew?: boolean,
 * public_email?: string, show_phone?: boolean, show_email?: boolean, specialties?: string[],
 * approaches?: string[], populations?: string[], years_in_practice?: number | "",
 * education?: string, office_area?: string, in_person?: boolean,
 * credential_override?: string, license_override?: string,
 * availability_status?: "" | "accepting" | "waitlist" | "not_accepting"}} ProfileEdit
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
  return {
    credential: credentialOverride || provider.credential || "",
    licenseNumbers: licenseOverride || (provider.registryLicenseNumbers ?? []).join(", "),
  };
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
