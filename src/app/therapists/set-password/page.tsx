import { redirect } from "next/navigation";
import { postAuthDestination } from "@/lib/authFlow.mjs";
import {
  getSessionUser,
  isProfessionalBackendConfigured,
} from "@/lib/professionalServer";
import SetPasswordForm from "./SetPasswordForm";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Create your password",
  robots: { index: false, follow: false },
};

export default async function SetPasswordPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string }>;
}) {
  const params = searchParams ? await searchParams : {};
  if (!isProfessionalBackendConfigured()) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="rounded-lg bg-navy px-5 py-6 text-3xl font-bold text-white">
          Create your password
        </h1>
        <p className="mt-4">Professional sign-in opens shortly.</p>
      </section>
    );
  }

  // The verified email link established the session that gets a user here.
  // No session means the verification step has not happened yet.
  const user = await getSessionUser(false);
  if (!user) redirect("/therapists/sign-in");
  // A user who already has a password has nothing to do here.
  if (postAuthDestination(user) === "/therapists/dashboard") {
    redirect("/therapists/dashboard");
  }

  return (
    <section className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="rounded-lg bg-navy px-5 py-6 text-3xl font-bold text-white">
        Create your password
      </h1>
      <p className="mt-4">
        Your email is verified. Choose a password for next time, and you will
        land on your dashboard.
      </p>
      <SetPasswordForm formError={params.error === "form"} />
    </section>
  );
}
