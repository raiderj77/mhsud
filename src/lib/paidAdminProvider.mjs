// Test-mode stub payment provider for the staged paid-admin build.
//
// There is deliberately no real processor integration here: no Stripe SDK,
// no external calls, no credentials. The stub exists so the staged build
// can exercise checkout, webhook, renewal, cancellation, and refund flows
// end to end with fictional providers before any activation decision.
//
// Test mode is on only when PAID_ADMIN_MODE is exactly "test" and a test
// webhook secret is configured. In every other configuration the paid
// checkout surface behaves exactly as it does today: unavailable.

export function isPaidAdminTestMode(env = process.env) {
  return env.PAID_ADMIN_MODE === "test" && typeof env.PAID_ADMIN_TEST_SECRET === "string" && env.PAID_ADMIN_TEST_SECRET.trim() !== "";
}

export function paidAdminTestSecret(env = process.env) {
  return isPaidAdminTestMode(env) ? env.PAID_ADMIN_TEST_SECRET : "";
}

// Creates a fictional checkout session. The URL stays on this site (the
// staged confirmation page); nothing leaves the server and no charge of
// any kind is created anywhere.
export function createTestCheckoutSession({ slug, plan, reference }) {
  const periodEnd = new Date(Date.now() + (plan === "annual" ? 365 : 30) * 24 * 60 * 60 * 1000).toISOString();
  return {
    id: `test_cs_${reference}`,
    provider: "test-stub",
    mode: "test",
    slug,
    plan,
    amount: plan === "annual" ? "$150/yr" : "$15/mo",
    periodEnd,
    url: `/therapists/pricing?checkout=test-complete&reference=${encodeURIComponent(reference)}`,
  };
}
