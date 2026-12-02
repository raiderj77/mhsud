// A claim submission triggers the same sign-in (magic link) email the
// sign-in page sends, so a claimant who submits the one form and waits
// actually gets a way in while manual review runs (least friction,
// Jason 2026-11-30). The decision logic lives here, dependency-free, so
// the rules are unit-testable without Supabase. The claim itself never
// fails because the email did.

// A second submission of the same listing by the same email within this
// window is the same person double-submitting, not a new request for a
// link, so it sends no second email. (The Roger Davis case, 2026-12-01:
// two claims for one listing two minutes apart, and no email at all
// until the sign-in route was triggered by hand.)
export const CLAIM_EMAIL_BURST_WINDOW_MS = 10 * 60 * 1000;

export function isClaimEmailBurst(recentClaims, slug, now = Date.now()) {
  if (!Array.isArray(recentClaims)) return false;
  return recentClaims.some(claim => {
    if (claim?.slug !== slug || claim?.status !== "pending") return false;
    const created = Date.parse(claim?.created_at ?? "");
    if (Number.isNaN(created)) return false;
    const age = now - created;
    return age >= 0 && age < CLAIM_EMAIL_BURST_WINDOW_MS;
  });
}

// Runs the send only when the claim was actually inserted and this
// submission is not a duplicate burst. Any send failure (including a
// Supabase rate limit) is reported as an outcome, never thrown: the
// claim stands either way.
export async function triggerClaimSignInEmail({ inserted, duplicate, send }) {
  if (!inserted) return "skipped";
  if (duplicate) return "duplicate";
  try {
    return (await send()) ? "sent" : "failed";
  } catch {
    return "failed";
  }
}
