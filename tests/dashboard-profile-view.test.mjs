import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import test, { after, before } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import ts from "typescript";
import { validateProfileEdit, visibleContact } from "../src/lib/professionalCore.mjs";

const run = promisify(execFile);
const read = relative => readFile(new URL(`../${relative}`, import.meta.url), "utf8");
const repoRoot = fileURLToPath(new URL("../", import.meta.url));
const srcRoot = path.join(repoRoot, "src");

// The dashboard edit screen and the public profile page render one shared
// component, ProfilePresentation. These tests render that exact component to
// HTML (TypeScript transpiled with the repo's own typescript, network and
// session plumbing stubbed, none of which runs during rendering) with fixture
// data shaped like an approved profile, in the shape the dashboard passes it.

const stubSpecifiers = new Map([
  ["server-only", "export default {};\n"],
  ["next/headers", "export async function cookies() { throw new Error('stubbed in tests'); }\nexport async function headers() { throw new Error('stubbed in tests'); }\n"],
  ["@supabase/ssr", "export function createServerClient() { throw new Error('stubbed in tests'); }\n"],
  ["@supabase/supabase-js", "export function createClient() { throw new Error('stubbed in tests'); }\n"],
]);

let outRoot;
let entryPath;
const emitted = new Map();

async function resolveSource(spec, fromFile) {
  const base = spec.startsWith("@/") ? path.join(srcRoot, spec.slice(2)) : path.resolve(path.dirname(fromFile), spec);
  for (const candidate of [base, `${base}.tsx`, `${base}.ts`, `${base}.mjs`, `${base}.js`,
    path.join(base, "index.tsx"), path.join(base, "index.ts"), path.join(base, "index.mjs")]) {
    if (existsSync(candidate) && !candidate.endsWith(".json")) return candidate;
  }
  return null;
}

async function emit(sourcePath) {
  if (emitted.has(sourcePath)) return emitted.get(sourcePath);
  const outPath = path.join(outRoot, path.relative(srcRoot, sourcePath).replace(/\.(tsx?|mjs|js)$/, ".mjs"));
  emitted.set(sourcePath, outPath);
  let code = await readFile(sourcePath, "utf8");
  if (!sourcePath.endsWith(".mjs")) {
    code = ts.transpileModule(code, {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
    }).outputText;
  }
  const specifiers = [...code.matchAll(/(?:from\s+|import\s+)["']([^"']+)["']/g)].map(match => match[1]);
  for (const spec of new Set(specifiers)) {
    let target;
    if (stubSpecifiers.has(spec)) {
      target = path.join(outRoot, "stubs", `${spec.replace(/[^a-z0-9]+/gi, "-")}.mjs`);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, stubSpecifiers.get(spec));
    } else if (spec.endsWith(".json")) {
      // The directory snapshot only supplies the "Data retrieved" line to this
      // component; the provider under test arrives as a prop.
      target = path.join(outRoot, "stubs", "snapshot.mjs");
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, "export default { generatedAt: '2026-11-30', source: 'nppes-registry', providers: [] };\n");
    } else if (spec.startsWith("@/") || spec.startsWith(".")) {
      const resolved = await resolveSource(spec, sourcePath);
      assert.ok(resolved, `cannot resolve ${spec} from ${sourcePath}`);
      target = await emit(resolved);
    } else {
      continue;
    }
    const relative = `./${path.relative(path.dirname(outPath), target).replaceAll(path.sep, "/")}`;
    code = code.replaceAll(`"${spec}"`, `"${relative}"`).replaceAll(`'${spec}'`, `"${relative}"`);
  }
  await mkdir(path.dirname(outPath), { recursive: true });
  await writeFile(outPath, code);
  return outPath;
}

before(async () => {
  outRoot = await mkdtemp(path.join(repoRoot, "tests", ".profile-view-"));
  const viewPath = await emit(path.join(srcRoot, "app", "therapists", "ProfileView.tsx"));
  entryPath = path.join(outRoot, "entry.mjs");
  await writeFile(entryPath, [
    `import { readFileSync } from "node:fs";`,
    `import { createElement } from "react";`,
    `import { renderToString } from "react-dom/server";`,
    `import { ProfilePresentation } from "./${path.relative(outRoot, viewPath).replaceAll(path.sep, "/")}";`,
    `const fixture = JSON.parse(readFileSync(process.argv[2], "utf8"));`,
    `process.stdout.write(renderToString(createElement(ProfilePresentation, fixture)));`,
  ].join("\n"));
});

after(async () => {
  await rm(outRoot, { recursive: true, force: true });
});

async function render(fixture) {
  const fixturePath = path.join(outRoot, `fixture-${process.hrtime.bigint()}.json`);
  await writeFile(fixturePath, JSON.stringify(fixture));
  const { stdout } = await run(process.execPath, [entryPath, fixturePath], { maxBuffer: 16 * 1024 * 1024 });
  // React SSR separates adjacent text expressions with comments; strip them
  // so assertions read the page as a visitor does.
  return stdout.replaceAll("<!-- -->", "");
}

// Fixtures shaped like the real records: the directory listing for Jason's
// approved claim and the therapist_profiles row behind it.
const provider = {
  npi: "1689024218",
  slug: "jason-ramirez-1689024218",
  name: "JASON RAMIREZ",
  credential: "RADT-1",
  city: "Salinas",
  state: "CA",
  zip: "93901",
  phone: "8317894938",
  specialties: ["Counselor"],
  registryLicenseNumbers: ["R-1206980715"],
  listingSource: "nppes",
};

const ownerRow = {
  slug: provider.slug,
  npi: provider.npi,
  phone: "8317894938",
  website: "",
  bio: "Counselor in Salinas.",
  insurances: ["Aetna"],
  languages: ["English"],
  session_fee: "$150",
  telehealth: true,
  accepting_new: true,
  updated_at: "2026-11-30T00:00:00.000Z",
  photo_path: "",
  public_email: "hello@example.com",
  show_phone: true,
  show_email: false,
  specialties: ["Addiction counseling"],
  approaches: [],
  populations: [],
  years_in_practice: 9,
  education: "",
  office_area: "",
  in_person: false,
  credential_override: null,
  license_override: null,
  availability_status: null,
  modalities: [],
  specialty_fees: [],
  license_verified_at: null,
  verification_basis: null,
  fee_confirmed_at: "2026-11-30T00:00:00.000Z",
  // Fresh as of whenever the suite runs, so the availability badge asserts.
  availability_confirmed_at: new Date().toISOString(),
};

// The dashboard shapes the owner row for public view with the same helper
// getProfileOverlay applies for the public page.
function asPublic(row) {
  const contact = visibleContact(row);
  return { ...row, phone: contact.phone, public_email: contact.email };
}

test("the dashboard edit screen profile is the public profile presentation", async () => {
  const html = await render({ provider, profile: asPublic(ownerRow) });
  assert.ok(html.includes("JASON RAMIREZ"));
  assert.ok(html.includes("Salinas, California"));
  assert.ok(html.includes("Contact and availability"));
  assert.ok(html.includes("Counselor in Salinas."));
  assert.ok(html.includes("Addiction counseling"));
  assert.ok(html.includes("Insurance accepted"));
  assert.ok(html.includes("Aetna"));
  assert.ok(html.includes("Session fee"));
  assert.ok(html.includes("$150"));
  assert.ok(html.includes("Years in practice"));
  assert.ok(html.includes("Accepting new patients"));
  assert.ok(html.includes('href="tel:8317894938"'));
  assert.ok(html.includes("Credentials on file"));
  assert.ok(html.includes("RADT-1"));
  assert.ok(html.includes("R-1206980715"));
  assert.ok(html.includes("provider-view/1689024218"));
  assert.match(html, />Claimed listing</);
  assert.doesNotMatch(html, />Unclaimed listing</);
  // Contact hidden by the owner's own toggles stays hidden in the preview.
  assert.ok(!html.includes("hello@example.com"));
  assert.ok(!html.includes("mailto:"));
  // The dashboard never renders the public share controls or records a view.
  assert.ok(!html.includes("Copy profile link"));
});

test("an unclaimed listing renders the registry section without a contact card", async () => {
  const html = await render({ provider, profile: null });
  assert.ok(html.includes("What the registry shows"));
  assert.match(html, />Unclaimed listing</);
  assert.ok(!html.includes("Contact and availability"));
});

test("a saved edit round-trips into the rendered profile", async () => {
  const edit = validateProfileEdit({
    slug: provider.slug,
    bio: "Updated bio.",
    sessionFee: "$175",
    acceptingNew: false,
    insurances: ["Aetna", "Cigna"],
    show_phone: false,
  });
  assert.ok(edit);
  // Mirror the profile API route's mapping from validated edit to stored row.
  const routeFields = { ...edit };
  delete routeFields.slug;
  const sessionFee = routeFields.sessionFee;
  delete routeFields.sessionFee;
  const acceptingNew = routeFields.acceptingNew;
  delete routeFields.acceptingNew;
  delete routeFields.years_in_practice;
  const saved = {
    ...ownerRow, ...routeFields,
    ...(sessionFee !== undefined ? { session_fee: sessionFee } : {}),
    ...(acceptingNew !== undefined ? { accepting_new: acceptingNew } : {}),
  };
  const html = await render({ provider, profile: asPublic(saved) });
  assert.ok(html.includes("Updated bio."));
  assert.ok(html.includes("$175"));
  assert.ok(html.includes("Cigna"));
  assert.ok(!html.includes("Accepting new patients"));
  assert.ok(!html.includes("tel:"));
});

test("owner-corrected registry fields are labeled clinician-supplied and keep the registry values visible", async () => {
  const corrected = { ...ownerRow, credential_override: "CADC-II", license_override: "C-998877" };
  const html = await render({ provider, profile: asPublic(corrected) });
  assert.ok(html.includes("Credentials on file"));
  assert.ok(html.includes("CADC-II"));
  // The corrected values carry the provider-supplied label, and the
  // registry values stay visible alongside, attributed to the registry.
  assert.ok(html.includes("(provided by the clinician)"));
  assert.ok(html.includes("Registry record:"));
  assert.ok(html.includes("RADT-1"));
  assert.ok(html.includes("California license numbers"));
  assert.ok(!html.includes("California license numbers reported to the registry"));
  assert.ok(html.includes("C-998877"));
  assert.ok(html.includes("Reported to the registry:"));
  assert.ok(html.includes("R-1206980715"));
  // Clearing the overrides restores the registry-only display, no label.
  const cleared = await render({ provider, profile: asPublic({ ...corrected, credential_override: "", license_override: "" }) });
  assert.ok(cleared.includes("RADT-1"));
  assert.ok(cleared.includes("R-1206980715"));
  assert.ok(cleared.includes("California license numbers reported to the registry"));
  assert.ok(!cleared.includes("provided by the clinician"));
  // No override at all renders the registry-only display too.
  const plain = await render({ provider, profile: asPublic(ownerRow) });
  assert.ok(!plain.includes("provided by the clinician"));
});

test("a saved override edit round-trips into the rendered profile", async () => {
  const edit = validateProfileEdit({ slug: provider.slug, credential_override: "CADC-II", license_override: "C-998877" });
  assert.ok(edit);
  const saved = { ...ownerRow, ...edit };
  const html = await render({ provider, profile: asPublic(saved) });
  assert.ok(html.includes("CADC-II"));
  assert.ok(html.includes("C-998877"));
  assert.ok(html.includes("(provided by the clinician)"));
  assert.ok(html.includes("RADT-1"));
});

test("the owner availability status wins over the legacy flag in the presentation", async () => {
  const waitlist = await render({ provider, profile: asPublic({ ...ownerRow, availability_status: "waitlist" }) });
  assert.ok(waitlist.includes("Waitlist"));
  assert.ok(!waitlist.includes("Accepting new patients"));
  const closed = await render({ provider, profile: asPublic({ ...ownerRow, availability_status: "not_accepting" }) });
  assert.ok(closed.includes("Not accepting new patients"));
  // The status wins even when the legacy flag disagrees.
  const open = await render({ provider, profile: asPublic({ ...ownerRow, availability_status: "accepting", accepting_new: false }) });
  assert.ok(open.includes("Accepting new patients"));
  // Unset keeps the legacy display: flag on shows the badge, off shows nothing.
  const legacyOff = await render({ provider, profile: asPublic({ ...ownerRow, accepting_new: false }) });
  assert.ok(!legacyOff.includes("Accepting new patients"));
  assert.ok(!legacyOff.includes("Not accepting new patients"));
});

test("chosen specialties render as links only when an explainer page exists", async () => {
  const profile = { ...ownerRow, modalities: ["emdr", "somatic-therapy", "cbt"] };
  const html = await render({ provider, profile: asPublic(profile) });
  assert.ok(html.includes("Therapy specialties"));
  // EMDR and CBT have explainer pages, so they link; Somatic Therapy has no
  // page yet and renders as plain text, never a dead link.
  assert.ok(html.includes('href="/therapists/specialties/emdr"'));
  assert.ok(html.includes('href="/therapists/specialties/cbt"'));
  assert.ok(html.includes("Somatic Therapy"));
  assert.ok(!html.includes("/therapists/specialties/somatic"));
  // No specialties chosen means no section at all.
  const none = await render({ provider, profile: asPublic(ownerRow) });
  assert.ok(!none.includes("Therapy specialties"));
});

test("per-specialty fee rows replace the legacy session fee on the profile", async () => {
  const profile = {
    ...ownerRow,
    specialty_fees: [
      { modality: "emdr", amount: 200, note: "90-minute sessions" },
      { modality: "cbt", amount: 150.5, note: "" },
    ],
  };
  const html = await render({ provider, profile: asPublic(profile) });
  assert.ok(html.includes("Fees by specialty"));
  assert.ok(html.includes("EMDR"));
  assert.ok(html.includes("$200"));
  assert.ok(html.includes("90-minute sessions"));
  assert.ok(html.includes("$150.50"));
  // The single session fee line is gone while rows exist.
  assert.ok(!html.includes("Session fee"));
  // With no rows the legacy line returns exactly as before.
  const legacy = await render({ provider, profile: asPublic(ownerRow) });
  assert.ok(legacy.includes("Session fee"));
  assert.ok(legacy.includes("$150"));
  assert.ok(!legacy.includes("Fees by specialty"));
});

test("a saved specialties and fees edit round-trips into the rendered profile", async () => {
  const edit = validateProfileEdit({
    slug: provider.slug,
    modalities: ["dbt", "act"],
    specialty_fees: [{ modality: "dbt", amount: 175, note: "" }],
  });
  assert.ok(edit);
  const saved = { ...ownerRow, ...edit };
  const html = await render({ provider, profile: asPublic(saved) });
  assert.ok(html.includes('href="/therapists/specialties/dbt"'));
  assert.ok(html.includes('href="/therapists/specialties/act"'));
  assert.ok(html.includes("Fees by specialty"));
  assert.ok(html.includes("$175"));
});

test("the dashboard form picks specialties and fees from the canonical list", async () => {
  const form = await read("src/app/therapists/dashboard/DashboardForm.tsx");
  assert.match(form, /import \{ MODALITIES, profileStrength \} from "@\/lib\/professionalCore\.mjs";/);
  // Specialties are checkboxes fed by the canonical list, not free text.
  assert.match(form, /\{MODALITIES\.map\(modality => \(/);
  assert.match(form, /checked=\{modalityChoices\.includes\(modality\.id\)\}/);
  assert.match(form, /modalities: modalityChoices,/);
  // Fee rows carry a specialty dropdown, an amount, and an optional note, and
  // are shaped into specialty_fees on save.
  assert.match(form, /specialty_fees: feeRows\.map\(row => \(\{ modality: row\.modality, amount: Number\(row\.amount\), note: row\.note \}\)\)/);
  assert.match(form, /Add a specialty fee/);
  assert.match(form, /Remove fee row/);
});

test("the verification receipt renders from the claim record, and only then", async () => {
  const receipted = {
    ...ownerRow,
    license_verified_at: "2026-12-01T05:17:46.967Z",
    verification_basis: "manual_review",
  };
  const html = await render({ provider, profile: asPublic(receipted) });
  assert.ok(html.includes("Claim verification"));
  assert.ok(html.includes("claimed and approved after manual review"));
  assert.ok(html.includes("CCAPP Credentialing"));
  assert.match(html, /href="https:\/\/ccappcredentialing\.org\/verify-credential\/"/);
  assert.ok(html.includes("Approved"));
  assert.ok(html.includes("November 30, 2026"));
  // No receipt data on the row means no receipt block, and unclaimed
  // listings never show one.
  const plain = await render({ provider, profile: asPublic(ownerRow) });
  assert.ok(!plain.includes("Claim verification"));
  assert.ok(!plain.includes("License verification"));
  const unclaimed = await render({ provider, profile: null });
  assert.ok(!unclaimed.includes("Claim verification"));
  // With a clinician-supplied correction on the same profile, the receipt
  // scopes itself to the registry record and does not credit the override:
  // the authority still comes from the registry credential (RADT-1, CCAPP),
  // never from the override, and the scope line renders.
  assert.ok(!html.includes("not covered by this verification"));
  const withOverride = await render({
    provider, profile: asPublic({ ...receipted, credential_override: "LCSW" }),
  });
  assert.ok(withOverride.includes("not covered by this verification"));
  assert.ok(withOverride.includes("CCAPP Credentialing"));
  assert.ok(!withOverride.includes("California Board of Behavioral Sciences"));
});

test("availability shows its confirmation while fresh and decays after 90 days", async () => {
  const fresh = await render({ provider, profile: asPublic({ ...ownerRow, availability_status: "accepting", accepting_new: false }) });
  assert.ok(fresh.includes("Accepting new patients"));
  assert.ok(fresh.includes("Confirmed"));
  const staleAt = new Date(Date.now() - 200 * 86_400_000).toISOString();
  const stale = await render({
    provider,
    profile: asPublic({ ...ownerRow, availability_status: "accepting", accepting_new: false, availability_confirmed_at: staleAt }),
  });
  assert.ok(stale.includes("Availability not recently confirmed"));
  assert.ok(!stale.includes("Accepting new patients"));
});

test("the dashboard form shows availability age and re-confirms in one tap", async () => {
  const form = await read("src/app/therapists/dashboard/DashboardForm.tsx");
  assert.match(form, /Availability last confirmed/);
  assert.match(form, /Re-confirm availability/);
  assert.match(form, /confirmAvailability: true/);
  const route = await read("src/app/therapists/api/profile/route.ts");
  assert.match(route, /body\?\.confirmAvailability === true/);
  assert.match(route, /confirmAvailability \? \{ availability_confirmed_at: now \}/);
});

test("the dashboard form carries the registry correction fields", async () => {
  const form = await read("src/app/therapists/dashboard/DashboardForm.tsx");
  assert.match(form, /name="credentialOverride" maxLength=\{80\} defaultValue=\{overlay\.credential_override \?\? ""\}/);
  assert.match(form, /name="licenseOverride" maxLength=\{120\} defaultValue=\{overlay\.license_override \?\? ""\}/);
  assert.match(form, /credential_override: text\("credentialOverride"\)/);
  assert.match(form, /license_override: text\("licenseOverride"\)/);
});

test("the dashboard form sets availability through the three-state status select", async () => {
  const form = await read("src/app/therapists/dashboard/DashboardForm.tsx");
  assert.match(form, /<select className=\{control\} name="availabilityStatus" value=\{availabilityChoice\}/);
  assert.match(form, /<option value="">Not set<\/option>/);
  assert.match(form, /<option value="accepting">Accepting new patients<\/option>/);
  assert.match(form, /<option value="waitlist">Waitlist<\/option>/);
  assert.match(form, /<option value="not_accepting">Not accepting new patients<\/option>/);
  // The old on/off checkbox is gone; the status writes only when changed and
  // keeps the legacy flag in step.
  assert.doesNotMatch(form, /name="acceptingNew" type="checkbox"/);
  assert.match(form, /availabilityChoice !== savedAvailability/);
  assert.match(form, /acceptingNew: availabilityChoice === "accepting"/);
});

test("dashboard and public page both render the shared presentation", async () => {
  const dashboard = await read("src/app/therapists/dashboard/page.tsx");
  const profilePage = await read("src/app/therapists/[slug]/page.tsx");
  const view = await read("src/app/therapists/ProfileView.tsx");
  assert.match(dashboard, /const contact = visibleContact\(overlay\);/);
  assert.match(dashboard, /<ProfilePresentation provider=\{listing\} profile=\{publicProfile\} \/>/);
  assert.ok(dashboard.indexOf("<ProfilePresentation") < dashboard.indexOf("<DashboardForm"));
  assert.match(dashboard, /View your public profile<\/Link>/);
  assert.match(profilePage, /<ProfilePresentation provider=\{provider\} profile=\{overlay\} share \/>/);
  assert.doesNotMatch(view, /DashboardForm|getOverlaysByEmail/);
});

test("successful dashboard writes refresh the profile presentation", async () => {
  const form = await read("src/app/therapists/dashboard/DashboardForm.tsx");
  assert.match(form, /import \{ useRouter \} from "next\/navigation";/);
  // Save, photo upload, confirm-details, and confirm-availability each
  // refresh the server-rendered profile above the form, so it never keeps
  // showing the page-load copy. (Was 3 before the availability re-confirm
  // shipped in phase 3; the count moved with the feature, deliberately.)
  assert.equal([...form.matchAll(/router\.refresh\(\)/g)].length, 4);
});
