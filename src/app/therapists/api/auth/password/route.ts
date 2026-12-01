import { isValidWorkEmail } from "@/lib/facilitiesCore.mjs";
import { postAuthDestination } from "@/lib/authFlow.mjs";
import {
  isProfessionalBackendConfigured,
  professionalAuth,
} from "@/lib/professionalServer";

// Returning-user sign-in: email + password. The SSR client writes the
// session cookies onto this response, so the dashboard sees the session.
export async function POST(request: Request) {
  if (!isProfessionalBackendConfigured()) {
    return Response.json(
      { error: "Professional sign-in opens shortly." },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => null);
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!isValidWorkEmail(email) || !password) {
    return Response.json(
      { error: "Enter your email and password." },
      { status: 400 },
    );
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
        return Response.json(
          {
            error:
              "That email is not verified yet. Send a verification link below and click it to finish.",
            needsVerification: true,
          },
          { status: 403 },
        );
      }
      return Response.json(
        { error: "Email or password did not match." },
        { status: 401 },
      );
    }
    return Response.json({ ok: true, destination: postAuthDestination(data.user) });
  } catch {
    return Response.json(
      { error: "Sign-in could not be completed. Try again." },
      { status: 503 },
    );
  }
}
