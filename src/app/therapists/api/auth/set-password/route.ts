import { validateNewPassword } from "@/lib/authFlow.mjs";
import {
  getSessionUser,
  isProfessionalBackendConfigured,
  professionalAuth,
} from "@/lib/professionalServer";

// Create-a-password step. Only reachable with a live session, which the
// verified email link just established. Saving the password also records
// password_set so later sign-ins route straight to the dashboard.
export async function POST(request: Request) {
  if (!isProfessionalBackendConfigured()) {
    return Response.json(
      { error: "Professional sign-in opens shortly." },
      { status: 503 },
    );
  }

  const user = await getSessionUser(false);
  if (!user) {
    return Response.json(
      { error: "Verify your email first, then create your password." },
      { status: 401 },
    );
  }

  const body = await request.json().catch(() => null);
  const password = typeof body?.password === "string" ? body.password : "";
  const problem = validateNewPassword(password);
  if (problem) {
    return Response.json({ error: problem }, { status: 400 });
  }

  try {
    const client = await professionalAuth();
    const { error } = await client.auth.updateUser({
      password,
      data: { password_set: true },
    });
    if (error) {
      return Response.json(
        { error: "That password could not be saved. Try again." },
        { status: 400 },
      );
    }
  } catch {
    return Response.json(
      { error: "That password could not be saved. Try again." },
      { status: 503 },
    );
  }
  return Response.json({ ok: true });
}
