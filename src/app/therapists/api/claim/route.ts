import { randomUUID } from "node:crypto";
import { getTherapist } from "@/lib/therapists";
import { validateClaim } from "@/lib/therapistsCore.mjs";

import { isClaimEmailBurst, triggerClaimSignInEmail } from "@/lib/claimSignInEmail.mjs";
import { evaluateClaimGate, licenseMatchesCredential } from "@/lib/professionalCore.mjs";
import { getClaimsByEmail, insertClaim, sendSignInLinkEmail } from "@/lib/professionalServer";

const headers = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
};

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return Response.json({ error: "Request body must be JSON." }, { status: 415, headers });
  }

  const body: unknown = await request.json().catch(() => null);
  const claim = validateClaim(body);
  if (!claim) {
    return Response.json({ error: "A listing and a valid email are required. Other fields are not accepted." }, { status: 400, headers });
  }
  const listing = getTherapist(claim.slug);
  if (!listing) {
    return Response.json({ error: "Listing not found." }, { status: 404, headers });
  }

  const gate = evaluateClaimGate(listing, claim.licenseNumber);
  if (gate.error) {
    return Response.json({
      error: "This listing is an associate registration. Claiming it requires a full California license number as proof of full licensure. An associate registration number does not count.",
    }, { status: 400, headers });
  }

  const recentClaims = await getClaimsByEmail(claim.workEmail.toLowerCase());
  const duplicate = isClaimEmailBurst(recentClaims, claim.slug);

  const reference = `MCT-T-${randomUUID().toUpperCase()}`;
  const inserted = await insertClaim({
    reference,
    slug: claim.slug,
    npi: listing.npi,
    work_email: claim.workEmail.toLowerCase(),
    license_number: claim.licenseNumber,
    license_match: licenseMatchesCredential(listing.credential, claim.licenseNumber),
    requires_licensure_proof: gate.associate,
    licensure_proof_number: gate.licensureProofNumber,
  });

  // Failure honesty (protective audit item A-11): if the claim was not
  // stored, say so and issue nothing. The submitter must never be told a
  // request exists, or that mail is on its way, when neither is true.
  if (!inserted) {
    return Response.json({
      error: "Your claim could not be saved, so nothing was submitted. Please try again in a few minutes.",
    }, { status: 503, headers });
  }

  // Least friction means the form is the whole ask, so the sign-in link
  // goes out with the claim instead of waiting for a separate trip to
  // the sign-in page. A failed or rate-limited send never fails the
  // claim, and a duplicate submission moments later sends no second
  // email. The outcome travels in the response so the form can
  // distinguish "link sent" from "link unavailable" instead of always
  // promising mail.
  const signInEmail = await triggerClaimSignInEmail({
    inserted: true,
    duplicate,
    send: () => sendSignInLinkEmail(claim.workEmail.toLowerCase()),
  });

  return Response.json({
    reference,
    status: "pending",
    eligibility: "manual-review",
    signInEmail,
  }, { headers });
}
