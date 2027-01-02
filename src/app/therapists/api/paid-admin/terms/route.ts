import { PAID_ADMIN_TERMS_VERSION } from "@/lib/paidAdminCore.mjs";
import { isPaidAdminTestMode } from "@/lib/paidAdminProvider.mjs";
import {
  getOverlayOwner,
  getSessionUser,
  recordPaidAdminTermsAcceptance,
} from "@/lib/professionalServer";

const headers = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
};

// Records the signed-in profile owner's explicit acceptance of the current
// paid-admin terms version. Checkout refuses anyone without this record.
// Staged: available in test mode only, like the rest of the paid-admin
// surface.
export async function POST(request: Request) {
  if (!isPaidAdminTestMode()) {
    return Response.json({ error: "checkout_unavailable" }, { status: 503, headers });
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return Response.json({ error: "Request body must be JSON." }, { status: 415, headers });
  }
  const body: unknown = await request.json().catch(() => null);
  const slug = typeof (body as { slug?: unknown })?.slug === "string" ? (body as { slug: string }).slug.trim() : "";
  const accepted = (body as { acceptTermsVersion?: unknown })?.acceptTermsVersion;
  if (!slug || accepted !== PAID_ADMIN_TERMS_VERSION) {
    return Response.json({ error: "The current terms version must be accepted explicitly." }, { status: 400, headers });
  }
  const user = await getSessionUser(false);
  if (!user?.email) {
    return Response.json({ error: "unauthenticated" }, { status: 401, headers });
  }
  const owner = await getOverlayOwner(slug);
  if (!owner) {
    return Response.json({ error: "profile_not_found" }, { status: 404, headers });
  }
  if (owner.owner_email.toLowerCase() !== user.email.toLowerCase()) {
    return Response.json({ error: "wrong_account" }, { status: 403, headers });
  }
  const recorded = await recordPaidAdminTermsAcceptance(slug, user.email, PAID_ADMIN_TERMS_VERSION);
  if (!recorded) {
    return Response.json({ error: "Your acceptance could not be saved, so nothing was recorded. Please try again in a few minutes." }, { status: 503, headers });
  }
  return Response.json({ accepted: true, termsVersion: PAID_ADMIN_TERMS_VERSION }, { headers });
}
