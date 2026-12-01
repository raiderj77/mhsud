import assert from "node:assert/strict";
import test from "node:test";
import { LOCKED_FIELDS, availabilityDisplay, licenseMatchesCredential, profileStrength, registryDisplay, validateProfileEdit, visibleContact } from "../src/lib/professionalCore.mjs";
import { validateClaim } from "../src/lib/therapistsCore.mjs";

const slug = "fixture-listing-1000000001";

test("profile edits accept and clean all editable fields", () => {
  const fields = {
    slug,
    phone: " +1 (555) 010-0101 ",
    website: "https://example.test/",
    bio: " A short introduction. ",
    insurances: [" Plan A "],
    languages: [" English "],
    sessionFee: " $80 ",
    telehealth: true,
    acceptingNew: false,
  };
  assert.deepEqual(validateProfileEdit(fields), {
    ...fields, phone: fields.phone.trim(), bio: fields.bio.trim(),
    insurances: ["Plan A"], languages: ["English"], sessionFee: "$80",
  });
  assert.deepEqual(validateProfileEdit({ slug, bio: "" }), { slug, bio: "" });
});

test("profile edits reject unknown and locked fields and invalid slugs", () => {
  for (const field of [...LOCKED_FIELDS.filter(field => field !== "slug"), "owner_email", "unknown"]) {
    assert.equal(validateProfileEdit({ slug, [field]: "fixture" }), null, field);
  }
  for (const body of [null, [], { slug: "../fixture" }, { slug: "x".repeat(251) }, {}, Object.create({ slug })]) {
    assert.equal(validateProfileEdit(body), null);
  }
});

test("profile edits reject unsafe values and enforce field bounds", () => {
  const bad = [
    ["website", "http://example.test"], ["website", ""], ["website", "https://example.test/" + "x".repeat(200)],
    ["bio", "<p>Hi</p>"], ["bio", "x".repeat(1201)], ["phone", "1".repeat(33)], ["phone", "call"],
    ["insurances", Array(13).fill("Plan")], ["insurances", ["x".repeat(61)]],
    ["languages", Array(13).fill("English")], ["languages", ["x".repeat(31)]],
    ["languages", [" "]], ["languages", Array(1)], ["sessionFee", "x".repeat(61)],
    ["telehealth", "true"], ["acceptingNew", 1],
    ["show_phone", 1], ["show_email", "true"], ["public_email", "a@example.test?body=fixture"],
    ["years_in_practice", -1], ["years_in_practice", 2.5], ["years_in_practice", 101],
  ];
  for (const [field, value] of bad) assert.equal(validateProfileEdit({ slug, [field]: value }), null, field);
});

test("profile edits accept registry display overrides and enforce their bounds", () => {
  assert.deepEqual(validateProfileEdit({ slug, credential_override: " CADC-II ", license_override: " R-1206980715 " }), {
    slug, credential_override: "CADC-II", license_override: "R-1206980715",
  });
  // An empty override is a valid edit: it clears the correction.
  assert.deepEqual(validateProfileEdit({ slug, credential_override: "", license_override: "" }), {
    slug, credential_override: "", license_override: "",
  });
  const bad = [
    ["credential_override", "x".repeat(81)], ["credential_override", "<b>CADC-II</b>"], ["credential_override", 42],
    ["license_override", "x".repeat(121)], ["license_override", "<i>R-1</i>"], ["license_override", null],
  ];
  for (const [field, value] of bad) assert.equal(validateProfileEdit({ slug, [field]: value }), null, field);
});

test("registry display prefers a set override and falls back to the registry verbatim", () => {
  const provider = { credential: "RADT-1", registryLicenseNumbers: ["R-1206980715"] };
  assert.deepEqual(registryDisplay(provider, null), { credential: "RADT-1", licenseNumbers: "R-1206980715" });
  assert.deepEqual(registryDisplay(provider, { credential_override: null, license_override: null }),
    { credential: "RADT-1", licenseNumbers: "R-1206980715" });
  assert.deepEqual(registryDisplay(provider, { credential_override: "", license_override: "  " }),
    { credential: "RADT-1", licenseNumbers: "R-1206980715" });
  assert.deepEqual(registryDisplay(provider, { credential_override: "CADC-II", license_override: null }),
    { credential: "CADC-II", licenseNumbers: "R-1206980715" });
  assert.deepEqual(registryDisplay(provider, { credential_override: null, license_override: "C-998877, R-1206980715" }),
    { credential: "RADT-1", licenseNumbers: "C-998877, R-1206980715" });
  assert.deepEqual(registryDisplay({ credential: "", registryLicenseNumbers: [] }, null),
    { credential: "", licenseNumbers: "" });
});

test("profile edits accept the three availability states and reject anything else", () => {
  for (const status of ["accepting", "waitlist", "not_accepting", ""]) {
    assert.deepEqual(validateProfileEdit({ slug, availability_status: status }), { slug, availability_status: status });
  }
  for (const status of ["open", "ACCEPTING", " waitlist ", true, null, 1]) {
    assert.equal(validateProfileEdit({ slug, availability_status: status }), null, String(status));
  }
});

test("availability display prefers the owner status and falls back to the legacy flag", () => {
  assert.equal(availabilityDisplay({ availability_status: "accepting", accepting_new: false }), "Accepting new patients");
  assert.equal(availabilityDisplay({ availability_status: "waitlist", accepting_new: true }), "Waitlist");
  assert.equal(availabilityDisplay({ availability_status: "not_accepting", accepting_new: true }), "Not accepting new patients");
  assert.equal(availabilityDisplay({ availability_status: null, accepting_new: true }), "Accepting new patients");
  assert.equal(availabilityDisplay({ availability_status: null, accepting_new: false }), "");
  assert.equal(availabilityDisplay({ availability_status: "", accepting_new: false }), "");
  assert.equal(availabilityDisplay({ accepting_new: true }), "Accepting new patients");
});

test("contact display requires both the saved value and explicit opt-in", () => {
  const profile = { phone: "+1 (555) 010-0101", public_email: "public@example.test", show_phone: false, show_email: false };
  assert.deepEqual(visibleContact(profile), { phone: "", email: "" });
  assert.deepEqual(visibleContact({ ...profile, show_phone: true, show_email: true }), {
    phone: "+15550100101", email: "public@example.test",
  });
  assert.deepEqual(visibleContact({ ...profile, phone: "", public_email: "", show_phone: true, show_email: true }), {
    phone: "", email: "",
  });
});

test("strength names every missing item and counts only opted-in contact details", () => {
  const profile = {
    photo_path: "", bio: "Fixture", specialties: ["Fixture specialty"], insurances: [],
    phone: "5550100101", public_email: "public@example.test", show_phone: true, show_email: false,
  };
  assert.deepEqual(profileStrength(profile), { percent: 50, missing: ["Photo", "Insurances", "Public email"] });
  assert.deepEqual(profileStrength({ ...profile, photo_path: "fixture.jpg", insurances: ["Plan"], show_email: true }), {
    percent: 100, missing: [],
  });
});

test("submitted license matches a full uppercased credential token", () => {
  assert.equal(licenseMatchesCredential("LCSW 12345", "12345"), true);
  assert.equal(licenseMatchesCredential("LCSW: ab123", "ab-123"), true);
  for (const value of ["123", "", undefined, "2345", "12346"]) {
    assert.equal(licenseMatchesCredential("LCSW 12345", value), false);
  }
});

test("claim validation accepts legacy payloads and cleans an optional license", () => {
  const body = { slug, workEmail: "provider@example.test" };
  assert.deepEqual(validateClaim(body), { ...body, licenseNumber: "" });
  assert.deepEqual(validateClaim({ ...body, licenseNumber: "ab-123" }), { ...body, licenseNumber: "AB123" });
  for (const licenseNumber of ["---", "123", "x".repeat(21), 12345, null]) {
    assert.equal(validateClaim({ ...body, licenseNumber }), null);
  }
});
