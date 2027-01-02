import { randomUUID } from "node:crypto";
import { evaluateCheckoutEligibility } from "@/lib/paidAdminCore.mjs";
import { createTestCheckoutSession, isPaidAdminTestMode } from "@/lib/paidAdminProvider.mjs";
import {
  getBoardVerification,
  getOverlayOwner,
  getPaidAdminTermsAcceptance,
  getSessionUser,
} from "@/lib/professionalServer";

const headers = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
};

// Staged paid-admin checkout. Outside test mode this route is closed,
// exactly like the disabled button on the pricing page: no session is
// created and no charge of any kind exists. In test mode every refusal is
// decided server-side by evaluateCheckoutEligibility and mirrored by the
// database gate public.therapist_paid_admin_eligibility.
export async function POST(request: Request) {
  if (!isPaidAdminTestMode()) {
    return Response.json({ error: "checkout_unavailable" }, { status: 503, headers });
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return Response.json({ error: "Request body must be JSON." }, { status: 415, headers });
  }
  const body: unknown = await request.json().catch(() => null);
  const slug = typeof (body as { slug?: unknown })?.slug === "string" ? (body as { slug: string }).slug.trim() : "";
  const plan = (body as { plan?: unknown })?.plan === "annual" ? "annual" : "monthly";
  if (!slug) {
    return Response.json({ error: "A listing is required." }, { status: 400, headers });
  }

  const user = await getSessionUser(false);
  const owner = await getOverlayOwner(slug);
  const boardVerification = await getBoardVerification(slug);
  const termsAcceptance = user?.email && owner
    ? await getPaidAdminTermsAcceptance(slug, owner.owner_email)
    : null;

  const decision = evaluateCheckoutEligibility({
    userEmail: user?.email ?? "",
    profile: owner ? { slug, ownerEmail: owner.owner_email } : null,
    boardVerification,
    termsAcceptance,
    now: new Date(),
  });
  if (!decision.allowed) {
    const status = decision.reason === "unauthenticated" ? 401 : decision.reason === "profile_not_found" ? 404 : 403;
    return Response.json({ error: decision.reason }, { status, headers });
  }

  const session = createTestCheckoutSession({ slug, plan, reference: randomUUID().toUpperCase() });
  return Response.json({ session }, { headers });
}
