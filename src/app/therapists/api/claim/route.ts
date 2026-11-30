import { randomUUID } from "node:crypto";
import { getTherapist } from "@/lib/therapists";
import { validateClaim } from "@/lib/therapistsCore.mjs";

import { evaluateClaimGate, licenseMatchesCredential } from "@/lib/professionalCore.mjs";
import { insertClaim } from "@/lib/professionalServer";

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

  const reference = `MCT-T-${randomUUID().toUpperCase()}`;
  await insertClaim({
    reference,
    slug: claim.slug,
    npi: listing.npi,
    work_email: claim.workEmail.toLowerCase(),
    license_number: claim.licenseNumber,
    license_match: licenseMatchesCredential(listing.credential, claim.licenseNumber),
    requires_licensure_proof: gate.associate,
    licensure_proof_number: gate.licensureProofNumber,
  });

  return Response.json({
    reference,
    status: "pending",
    eligibility: "manual-review",
  }, { headers });
}
