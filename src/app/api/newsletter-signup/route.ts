import { NextResponse } from "next/server";

/**
 * POST /api/newsletter-signup
 *
 * Stores one email address for the MindCheck Tools educational
 * newsletter in the shared fleet subscriber list (Supabase project
 * yfd-hub, table public.fleet_subscribers, site = 'mindcheck').
 *
 * Privacy contract (AGENTS.md, Email + Privacy architecture):
 * - Email address only. The source is a fixed generic label; the
 *   request page, referrer, screener, score, and any health state are
 *   not captured, so a subscription cannot be combined with
 *   health information.
 * - The browser never talks to the database directly and no capture
 *   key ships in client code. This route uses the project's
 *   insert-only publishable key from server environment variables
 *   (FLEET_CAPTURE_ENDPOINT, FLEET_CAPTURE_KEY); the table's row-level
 *   security allows anonymous INSERT only, never reads.
 * - A filled honeypot field ("website") silently returns success
 *   without storing anything.
 *
 * Responses: 201 stored, 409 already subscribed, 400 invalid email,
 * 503 capture not configured, 502 storage failed.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Split-based email shape check. A regular expression with nested
// quantifiers over the address is a polynomial-backtracking (ReDoS)
// risk on uncontrolled input, so the shape is checked with splits.
function isPlausibleEmail(value: string): boolean {
  if (value.length === 0 || value.length > 254 || /\s/.test(value)) {
    return false;
  }
  const parts = value.split("@");
  if (parts.length !== 2) {
    return false;
  }
  const [local, domain] = parts;
  if (!local || !domain) {
    return false;
  }
  const labels = domain.split(".");
  if (labels.length < 2) {
    return false;
  }
  return labels.every((label) => label.length > 0);
}

export async function POST(request: Request) {
  let body: { email?: unknown; website?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; website?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  // Honeypot: bots fill the hidden field. Pretend success, store nothing.
  if (typeof body.website === "string" && body.website.length > 0) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!isPlausibleEmail(email)) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const endpoint = process.env.FLEET_CAPTURE_ENDPOINT?.trim() ?? "";
  const key = process.env.FLEET_CAPTURE_KEY?.trim() ?? "";
  if (!/^https:\/\/[a-z0-9]+\.supabase\.co\/rest\/v1\/fleet_subscribers$/.test(endpoint) || !key) {
    return NextResponse.json({ ok: false, error: "not-configured" }, { status: 503 });
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        site: "mindcheck",
        email,
        source: "newsletter-signup",
      }),
    });
    if (response.status === 201) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }
    if (response.status === 409) {
      return NextResponse.json({ ok: false, error: "already" }, { status: 409 });
    }
    return NextResponse.json({ ok: false, error: "storage" }, { status: 502 });
  } catch {
    return NextResponse.json({ ok: false, error: "storage" }, { status: 502 });
  }
}
