import { isValidWorkEmail } from "@/lib/facilitiesCore.mjs";
import { postAuthDestination } from "@/lib/authFlow.mjs";
import {
  isProfessionalBackendConfigured,
  professionalAuth,
} from "@/lib/professionalServer";

// Returning-user sign-in: email + password. The SSR client writes the
// session cookies onto this response, so the dashboard sees the session.
//
// Two callers: the sign-in form's fetch (JSON) and the form itself when
// client code never runs (native POST, form-encoded). The native path is
// answered with 303 redirects whose Location is always a fixed path, so
// submitted credentials travel in the request body only and never appear
// in a URL or a log line.
export async function POST(request: Request) {
  const isFormPost =
    request.headers
      .get("content-type")
      ?.split(";")[0]
      .trim()
      .toLowerCase() === "application/x-www-form-urlencoded";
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
  let password = "";
  if (isFormPost) {
    const form = await request.formData().catch(() => null);
    email = String(form?.get("email") ?? "").trim().toLowerCase();
    password = String(form?.get("password") ?? "");
  } else {
    const body = await request.json().catch(() => null);
    email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    password = typeof body?.password === "string" ? body.password : "";
  }
  if (!isValidWorkEmail(email) || !password) {
    return fail({ error: "Enter your email and password." }, 400);
  }

  try {
    const client = await professionalAuth();
    const { data, error } = await client.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      // An address that was never verified gets pointed at the
      // verification step instead of a dead end.
      if (/not confirmed/i.test(error.message)) {
        return fail(
          {
            error:
              "That email is not verified yet. Send a verification link below and click it to finish.",
            needsVerification: true,
          },
          403,
        );
      }
      return fail({ error: "Email or password did not match." }, 401);
    }
    const destination = postAuthDestination(data.user);
    return isFormPost
      ? redirectTo(destination)
      : Response.json({ ok: true, destination });
  } catch {
    return fail(
      { error: "Sign-in could not be completed. Try again." },
      503,
    );
  }
}
