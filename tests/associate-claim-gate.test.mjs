import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  evaluateClaimGate,
  isAssociateCredential,
  isAssociateLicenseField,
  isAssociateListing,
  isAssociateRegistration,
  validateLicensureProof,
} from "../src/lib/professionalCore.mjs";

// Fixtures shaped like real directory records pulled from the CA snapshot.
const haylieShape = { credential: "ASW", registryLicenseNumbers: ["ASW90901"] };
const fusedShape = { credential: "APCC21511", registryLicenseNumbers: ["APCC21511"] };
const dualFusedShape = { credential: "AMFT154471 APCC19081", registryLicenseNumbers: ["AMFT154471", "APCC19081"] };
const blankCredentialShape = { credential: "", registryLicenseNumbers: ["ASW133629"] };
const degreeOnlyShape = { credential: "MSW", registryLicenseNumbers: ["ASW95768"] };
const wordFormShape = { credential: "Registered Associate Clinical Social Worker", registryLicenseNumbers: [] };
const internLicenseShape = { credential: "", registryLicenseNumbers: ["MFT INTERN# 71434"] };
const associateWordShape = { credential: "", registryLicenseNumbers: ["ASSOCIATE"] };
const fusedInternCredentialShape = { credential: "MFTINTERN", registryLicenseNumbers: [] };
const fusedInternLicenseShape = { credential: "", registryLicenseNumbers: ["MFTINTERN71434"] };
const traineeLicenseShape = { credential: "", registryLicenseNumbers: ["TRAINEE"] };
const degreeShape = { credential: "ASSOCIATES DEGREE", registryLicenseNumbers: [] };
const lcswShape = { credential: "LCSW", registryLicenseNumbers: ["123456"] };
const lmftShape = { credential: "LMFT", registryLicenseNumbers: ["LMFT98765"] };
const sapnaShape = { credential: "LPCC, SUDCC", registryLicenseNumbers: ["9241", "LPCC9241"] };
const jasonShape = { credential: "RADT-1", registryLicenseNumbers: ["R-1206980715"] };
const blankShape = { credential: "", registryLicenseNumbers: [] };

test("associate registrations are recognized bare, fused, and formatted", () => {
  for (const value of ["ASW90901", "ASW117207", "asw-90901", "AMFT 154471", "APCC21511", "ACSW12345", "ASW"]) {
    assert.equal(isAssociateRegistration(value), true, value);
  }
  for (const value of ["", "123456", "LCSW123456", "LMFT98765", "LPCC9241", "9241", "R1206980715", "PSY12345", undefined, null]) {
    assert.equal(isAssociateRegistration(value), false, String(value));
  }
});

test("associate credentials are recognized as tokens, fused tokens, and word forms", () => {
  for (const credential of ["ASW", "APCC21511", "AMFT154471 APCC19081", "Registered Associate Clinical Social Worker", "Clinical Intern", "MFT Trainee"]) {
    assert.equal(isAssociateCredential(credential), true, credential);
  }
  for (const credential of ["LCSW", "LMFT", "LPCC, SUDCC", "RADT-1", "MSW", "", undefined]) {
    assert.equal(isAssociateCredential(credential), false, String(credential));
  }
});

test("listings classify as associate from credential or registration numbers", () => {
  for (const listing of [haylieShape, fusedShape, dualFusedShape, blankCredentialShape, degreeOnlyShape, wordFormShape,
    internLicenseShape, associateWordShape, fusedInternCredentialShape, fusedInternLicenseShape, traineeLicenseShape]) {
    assert.equal(isAssociateListing(listing), true, JSON.stringify(listing));
  }
  for (const listing of [lcswShape, lmftShape, sapnaShape, jasonShape, blankShape, degreeShape, null, undefined, {}]) {
    assert.equal(isAssociateListing(listing), false, JSON.stringify(listing));
  }
});

test("registry license fields recognize associate word forms in every registry shape", () => {
  for (const value of ["MFT INTERN# 71434", "MFTINTERN71434", "71434 INTERN", "INTERN", "TRAINEE", "ASSOCIATE", "REGISTERED INTERN 123456", "ASW90901"]) {
    assert.equal(isAssociateLicenseField(value), true, value);
  }
  for (const value of ["", "123456", "LCSW123456", "LPCC9241", "R1206980715", "NONE", "PENDING", undefined, null]) {
    assert.equal(isAssociateLicenseField(value), false, String(value));
  }
  assert.deepEqual(evaluateClaimGate(internLicenseShape, ""), {
    associate: true, licensureProofNumber: "", error: "associate_proof_required",
  });
  assert.deepEqual(evaluateClaimGate(associateWordShape, "ASSOCIATE"), {
    associate: true, licensureProofNumber: "", error: "associate_proof_required",
  });
});

test("licensure proof accepts full license numbers and rejects associate registrations", () => {
  assert.equal(validateLicensureProof("123456"), "123456");
  assert.equal(validateLicensureProof("LCSW 123456"), "LCSW123456");
  assert.equal(validateLicensureProof("lmft-98765"), "LMFT98765");
  for (const value of ["", "123", "ASW90901", "asw117207", "AMFT154471", "ASSOCIATE", "MFT INTERN 71434", "TRAINEE", "x".repeat(21), undefined, null]) {
    assert.equal(validateLicensureProof(value), "", String(value));
  }
});

test("claim gate blocks associate claims without full licensure proof", () => {
  assert.deepEqual(evaluateClaimGate(haylieShape, ""), {
    associate: true, licensureProofNumber: "", error: "associate_proof_required",
  });
  assert.deepEqual(evaluateClaimGate(haylieShape, "ASW90901"), {
    associate: true, licensureProofNumber: "", error: "associate_proof_required",
  });
  assert.deepEqual(evaluateClaimGate(fusedShape, "APCC21511"), {
    associate: true, licensureProofNumber: "", error: "associate_proof_required",
  });
});

test("claim gate lets associate claims with a full license number proceed to pending", () => {
  assert.deepEqual(evaluateClaimGate(haylieShape, "123456"), {
    associate: true, licensureProofNumber: "123456",
  });
  assert.deepEqual(evaluateClaimGate(blankCredentialShape, "LCSW 123456"), {
    associate: true, licensureProofNumber: "LCSW123456",
  });
});

test("claim gate leaves non-associate claims on the legacy optional path", () => {
  assert.deepEqual(evaluateClaimGate(sapnaShape, ""), { associate: false, licensureProofNumber: "" });
  assert.deepEqual(evaluateClaimGate(lcswShape, ""), { associate: false, licensureProofNumber: "" });
  assert.deepEqual(evaluateClaimGate(jasonShape, "R-1206980715"), { associate: false, licensureProofNumber: "" });
  assert.deepEqual(evaluateClaimGate(blankShape, ""), { associate: false, licensureProofNumber: "" });
});

const read = path => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("claim form has no email-the-reference step and confirms receipt instead", async () => {
  const form = await read("src/app/therapists/claim/ClaimForm.tsx");
  assert.doesNotMatch(form, /Open claim email|Email this reference|mailto:hello@mindchecktools\.com/);
  assert.match(form, /Claim received/);
  assert.match(form, /nothing else to send/);
  assert.match(form, /\/therapists\/sign-in/);
});

test("claim page shows the associate gate copy for associate listings", async () => {
  const page = await read("src/app/therapists/claim/page.tsx");
  assert.match(page, /isAssociateListing/);
  assert.match(page, /This listing is an associate registration/);
  assert.match(page, /cannot be approved without it/);
});
