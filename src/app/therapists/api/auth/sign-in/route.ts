import { isValidWorkEmail } from "@/lib/facilitiesCore.mjs";
import { SITE_URL } from "@/lib/metadata";
import { isProfessionalBackendConfigured, professionalAuth } from "@/lib/professionalServer";

// Sends the verification email (Supabase calls it a one-time sign-in link).
// The response stays identical for every valid address so the endpoint
// cannot be used to look up accounts, with one exception: a rate limit is
// safe to name, because otherwise the user waits for an email that the
// server already refused to send.
export async function POST(request: Request) {
  if (!isProfessionalBackendConfigured()) {
    return Response.json({ error: "Professional sign-in opens shortly." }, { status: 503 });
  }

  const isJson = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() === "application/json";
  const body = isJson ? await request.json().catch(() => null) : null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!isValidWorkEmail(email)) {
    return Response.json({ error: "Enter a valid email." }, { status: 400 });
  }

  try {
    const client = await professionalAuth();
    const { error } = await client.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${SITE_URL}/therapists/auth/callback` },
    });
    if (error && (error.code === "over_email_send_rate_limit" || /rate limit/i.test(error.message))) {
      return Response.json(
        { error: "A few links were just sent. Wait a few minutes, then ask for a new one." },
        { status: 429 },
      );
    }
  } catch {
    // The response is deliberately identical for all valid email addresses.
  }
  return Response.json({ message: "If a verification link can be sent, check your email." });
}
