import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { matchesDetailFilters, parseDetailFilters, profileStrength } from "../src/lib/professionalCore.mjs";
import { applyBillingEvent, createBillingState } from "../src/lib/paidAdminCore.mjs";

const read = relative => readFile(new URL(`../${relative}`, import.meta.url), "utf8");

// DOTTIE's second synthetic acceptance test, pinned: for the same
// independently verified fictional provider, toggling only the paid admin
// subscription must leave public rank inputs, detail-filter eligibility,
// badges, and every public appearance identical. Only non-public paid
// administrative work changes.

const overlay = {
  slug: "jane-doe-lmft",
  insurances: ["Aetna"],
  languages: ["English", "Spanish"],
  modalities: ["emdr"],
  specialty_fees: [{ modality: "individual", amount: 150, note: "" }],
  session_fee: "$150",
  telehealth: true,
  accepting_new: true,
  availability_status: "accepting",
  photo_path: "jane-doe-lmft/photo.png",
  bio: "Fictional provider used only in tests.",
  specialties: ["Anxiety"],
  phone: "",
  public_email: "",
  show_phone: false,
  show_email: false,
};

function publicOutputs(forOverlay = overlay) {
  // parseDetailFilters takes a plain params object, as the directory
  // page passes it; URLSearchParams would silently empty every filter.
  const filters = parseDetailFilters({ insurance: "aetna", language: "spanish", modality: "emdr", telehealth: "1", availability: "accepting" });
  return {
    matches: matchesDetailFilters(forOverlay, filters),
    misses: matchesDetailFilters(forOverlay, parseDetailFilters({ insurance: "cigna" })),
    strength: profileStrength(forOverlay),
  };
}

test("toggling the admin subscription changes no public output", () => {
  const before = publicOutputs();
  // Toggle the subscription on in its own store, then off again. The
  // public functions never receive it; this pins that the outputs are
  // byte-identical either way.
  const on = applyBillingEvent(createBillingState(), { id: "evt_on", type: "checkout.completed", periodEnd: "2027-01-31T12:00:00Z" }).state;
  assert.equal(on.entitlementActive, true);
  assert.deepEqual(publicOutputs(), before);
  const off = applyBillingEvent(on, { id: "evt_off", type: "charge.refunded" }).state;
  assert.equal(off.entitlementActive, false);
  assert.deepEqual(publicOutputs(), before);
});

test("a free owner edit has the same filter impact with and without the subscription", () => {
  // The staged paid scope is private reports and reminders only; the
  // provider edits their own listing through the free route. The same
  // factual edit (adding Cigna) must move the same filter verdict in
  // both subscription states, and the edit itself must be what moves it.
  const edited = { ...overlay, insurances: ["Aetna", "Cigna"] };
  const before = { original: publicOutputs(), edited: publicOutputs(edited) };
  assert.equal(before.original.misses, false, "the unedited listing misses the Cigna filter");
  assert.equal(before.edited.misses, true, "the free edit is what makes the listing match");
  const on = applyBillingEvent(createBillingState(), { id: "evt_on", type: "checkout.completed", periodEnd: "2027-01-31T12:00:00Z" }).state;
  assert.equal(on.entitlementActive, true);
  assert.deepEqual({ original: publicOutputs(), edited: publicOutputs(edited) }, before);
});

test("no public directory surface reads paid-admin state", async () => {
  const publicSurfaces = [
    "src/lib/therapistsCore.mjs",
    "src/lib/professionalCore.mjs",
    "src/lib/therapists.ts",
    "src/app/therapists/page.tsx",
  ];
  for (const file of publicSurfaces) {
    const source = await read(file);
    assert.ok(!/paidAdmin|paid_admin|therapist_paid_admin|board_verifications/.test(source), `${file} must not reference paid-admin state`);
  }
  const server = await read("src/lib/professionalServer.ts");
  const publicColumns = server.match(/const profileColumns = "([^"]+)"/);
  assert.ok(publicColumns, "profileColumns found");
  assert.ok(!/paid|subscription|billing/.test(publicColumns[1]), "public profile columns carry no billing fields");
});

test("the paid tier is labeled as administration, never as verification", async () => {
  const core = await read("src/lib/therapistsCore.mjs");
  assert.ok(!core.includes("Claimed + License Verified profile"), "the old conflated tier label is gone");
  assert.match(core, /Profile administration for claimed, license-verified listings/);
  assert.match(core, /price: "\$15\/mo"/, "the price itself is unchanged");
  assert.match(core, /annual: "\$150\/yr"/);
});
