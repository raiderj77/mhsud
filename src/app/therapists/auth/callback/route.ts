import { NextResponse } from "next/server";
import { postAuthDestination } from "@/lib/authFlow.mjs";
import { isProfessionalBackendConfigured, professionalAuth } from "@/lib/professionalServer";

// Two link shapes land here:
// 1. token_hash + type, from the MindCheck email templates. verifyOtp needs
//    no cookie from the requesting browser, so the link works on any device.
// 2. code, the older Supabase verify-hop shape. exchangeCodeForSession needs
//    the PKCE verifier cookie set when the link was requested, so it only
//    works in the same browser that asked for the link.
// A verified user with no password yet is sent to create one; everyone else
// goes to the dashboard. Failures land back on sign-in with an explanation
// instead of the old silent bounce.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const fail = () =>
    NextResponse.redirect(new URL("/therapists/sign-in?error=link", url));
  if (!isProfessionalBackendConfigured()) return fail();

  try {
    const client = await professionalAuth();
    const tokenHash = url.searchParams.get("token_hash");
    const type = url.searchParams.get("type");
    const code = url.searchParams.get("code");

    if (tokenHash && type) {
      const { data, error } = await client.auth.verifyOtp({
        token_hash: tokenHash,
        type: type as "magiclink" | "signup" | "recovery" | "email",
      });
      if (!error && data.user) {
        return NextResponse.redirect(
          new URL(postAuthDestination(data.user), url),
        );
      }
      return fail();
    }

    if (code) {
      const { data, error } = await client.auth.exchangeCodeForSession(code);
      if (!error && data.user) {
        return NextResponse.redirect(
          new URL(postAuthDestination(data.user), url),
        );
      }
    }
  } catch {
    // Fall through to the explained failure below.
  }
  return fail();
}
