import { validateNewPassword } from "@/lib/authFlow.mjs";
import {
  getSessionUser,
  isProfessionalBackendConfigured,
  professionalAuth,
} from "@/lib/professionalServer";

// Create-a-password step. Only reachable with a live session, which the
// verified email link just established. Saving the password also records
// password_set so later sign-ins route straight to the dashboard.
//
// Two callers: the form's fetch (JSON) and the form itself when client
// code never runs (native POST, form-encoded). The native path is
// answered with 303 redirects whose Location is always a fixed path, so
// the new password travels in the request body only and never appears in
// a URL or a log line.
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
  const formFail = () => redirectTo("/therapists/set-password?error=form");
  const fail = (body: object, status: number) =>
    isFormPost ? formFail() : Response.json(body, { status });

  if (!isProfessionalBackendConfigured()) {
    return fail({ error: "Professional sign-in opens shortly." }, 503);
  }

  const user = await getSessionUser(false);
  if (!user) {
    return isFormPost
      ? redirectTo("/therapists/sign-in")
      : Response.json(
          { error: "Verify your email first, then create your password." },
          { status: 401 },
        );
  }

  let password = "";
  if (isFormPost) {
    const form = await request.formData().catch(() => null);
    password = String(form?.get("password") ?? "");
    const confirm = String(form?.get("confirm") ?? "");
    // The client form checks the match before fetching; the native path
    // has no client code, so the match is checked here instead.
    if (password !== confirm) {
      return formFail();
    }
  } else {
    const body = await request.json().catch(() => null);
    password = typeof body?.password === "string" ? body.password : "";
  }
  const problem = validateNewPassword(password);
  if (problem) {
    return fail({ error: problem }, 400);
  }

  try {
    const client = await professionalAuth();
    const { error } = await client.auth.updateUser({
      password,
      data: { password_set: true },
    });
    if (error) {
      return fail(
        { error: "That password could not be saved. Try again." },
        400,
      );
    }
  } catch {
    return fail(
      { error: "That password could not be saved. Try again." },
      503,
    );
  }
  return isFormPost
    ? redirectTo("/therapists/dashboard")
    : Response.json({ ok: true });
}
