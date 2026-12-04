"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

export default function ClaimForm({ slug, associate = false }: { slug: string; associate?: boolean }) {
  const [workEmail, setWorkEmail] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState("");
  const [signInEmail, setSignInEmail] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setReference("");
    try {
      const response = await fetch("/therapists/api/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, workEmail, ...(licenseNumber.trim() ? { licenseNumber } : {}) }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(typeof result.error === "string" && result.error
          ? result.error
          : "The claim could not be started. Check your email and try again.");
        return;
      }
      setWorkEmail("");
      setLicenseNumber("");
      setReference(result.reference);
      setSignInEmail(typeof result.signInEmail === "string" ? result.signInEmail : "");
    } catch {
      setError("The claim could not be started. Check your email and try again.");
    } finally {
      setBusy(false);
    }
  }


  return (
    <div className="mt-6">
      <form method="post" action="/therapists/api/claim" onSubmit={submit} className="space-y-3 rounded-lg border border-neutral-400 p-4">
        <label htmlFor="therapist-work-email" className="block font-medium">Your email</label>
        <input id="therapist-work-email" required type="email" autoComplete="email" maxLength={254}
          value={workEmail} onChange={event => { setWorkEmail(event.target.value); setReference(""); }}
          readOnly={busy}
          className="block min-h-[44px] w-full rounded-lg border border-neutral-400 bg-white px-3 text-neutral-900 dark:bg-neutral-900 dark:text-neutral-50" />
        <p className="text-neutral-700 dark:text-neutral-300">Use any email you check regularly, a personal email is fine. Your sign-in link is sent here. This email stays private and never appears on your public profile.</p>
        {associate ? (
          <>
            <label htmlFor="therapist-license" className="block font-medium">Your full California license number (required)</label>
            <p id="therapist-license-help">This listing is an associate registration, so claiming it takes proof of full licensure. Enter your full California license number here, not an associate registration number. Manual review verifies it against the California board before the claim can be approved.</p>
          </>
        ) : (
          <>
            <label htmlFor="therapist-license" className="block font-medium">California license number (optional)</label>
            <p id="therapist-license-help">Matching the license number on your listing speeds up verification.</p>
          </>
        )}
        <input id="therapist-license" type="text" autoComplete="off" aria-describedby="therapist-license-help" required={associate}
          value={licenseNumber} onChange={event => setLicenseNumber(event.target.value)} readOnly={busy}
          className="block min-h-[44px] w-full rounded-lg border border-neutral-400 bg-white px-3 text-neutral-900 dark:bg-neutral-900 dark:text-neutral-50" />
        <button type="submit" disabled={busy} className="min-h-[44px] rounded-lg bg-neutral-900 px-4 text-white disabled:opacity-60 dark:bg-neutral-100 dark:text-neutral-900">
          {busy ? "Starting claim…" : "Start claim"}
        </button>
      </form>
      {error && <p className="mt-3 text-red-800 dark:text-red-300" role="alert">{error}</p>}
      <div aria-live="polite">
        {reference && (
          <section className="mt-4 rounded-lg border border-neutral-400 p-4">
            <h2 className="text-xl font-semibold">Claim received</h2>
            <p className="mt-2">Your claim reference is {reference}. Keep it for your records. Submitting the form was the whole request, there is nothing else to send and no email to write.</p>
            {signInEmail === "failed" ? (
              <p className="mt-2">Your claim was saved, but the sign-in email could not be sent just now. Get a fresh link any time from the sign-in page below.</p>
            ) : (
              <p className="mt-2">A sign-in email is on its way to the email you entered above. If it does not arrive in a few minutes, check your spam folder, or get a new link from the sign-in page below.</p>
            )}
            <p className="mt-2">We review claims by hand on our side. While the review runs, sign in with the email you entered above to see your claim status. As soon as the claim is approved, your dashboard opens the profile for editing.</p>
            <Link className="mt-2 inline-flex min-h-[44px] items-center underline" href="/therapists/sign-in">
              Sign in to see your claim
            </Link>
          </section>
        )}
      </div>
    </div>
  );
}
