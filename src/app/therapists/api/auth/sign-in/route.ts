import { isValidWorkEmail } from "@/lib/facilitiesCore.mjs";
import { SITE_URL } from "@/lib/metadata";
import { isProfessionalBackendConfigured, professionalAuth } from "@/lib/professionalServer";

// Sends the verification email (Supabase calls it a one-time sign-in link).
// The response stays identical for every valid address so the endpoint
// cannot be used to look up accounts, with one exception: a rate limit is
// safe to name, because otherwise the user waits for an email that the
// server already refused to send.
//
// Two callers: the form's fetch (JSON) and the form itself when client
// code never runs (native POST, form-encoded). The native path is
// answered with 303 redirects to fixed paths, so the submitted address
// never appears in a URL.
export async function POST(request: Request) {
  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  const isFormPost = contentType === "application/x-www-form-urlencoded";
  const redirectTo = (path: string) =>
    new Response(null, {
      status: 303,
      headers: { Location: new URL(path, request.url).toString() },
    });
  const formFail = () => redirectTo("/therapists/sign-in?error=form");
  const fail = (body: object, status: number) =>
    isFormPost ? formFail() : Response.json(body, { status });

  if (!isProfessionalBackendConfigured()) {
    return fail({ error: "Professional sign-in opens shortly." }, 503);
  }

  let email = "";
  if (isFormPost) {
    const form = await request.formData().catch(() => null);
    email = String(form?.get("email") ?? "").trim().toLowerCase();
  } else if (contentType === "application/json") {
    const body = await request.json().catch(() => null);
    email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  }
  if (!isValidWorkEmail(email)) {
    return fail({ error: "Enter a valid email." }, 400);
  }

  try {
    const client = await professionalAuth();
    const { error } = await client.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${SITE_URL}/therapists/auth/callback` },
    });
    if (error && (error.code === "over_email_send_rate_limit" || /rate limit/i.test(error.message))) {
      return isFormPost
        ? formFail()
        : Response.json(
            { error: "A few links were just sent. Wait a few minutes, then ask for a new one." },
            { status: 429 },
          );
    }
  } catch {
    // The response is deliberately identical for all valid email addresses.
  }
  return isFormPost
    ? redirectTo("/therapists/sign-in?sent=1")
    : Response.json({ message: "If a verification link can be sent, check your email." });
}
