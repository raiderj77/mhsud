"use client";

import { useState, type FormEvent } from "react";

// One page, two paths:
// - Returning users sign in with email + password.
// - New or not-yet-verified users ask for a verification link; clicking it
//   brings them back signed in so they can create a password.
export default function SignInForm({ linkError = false }: { linkError?: boolean }) {
  const [signInBusy, setSignInBusy] = useState(false);
  const [signInMessage, setSignInMessage] = useState("");
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [verifyMessage, setVerifyMessage] = useState("");

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSignInBusy(true);
    setSignInMessage("");
    try {
      const response = await fetch("/therapists/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const result = await response.json();
      if (response.ok) {
        window.location.assign(result.destination ?? "/therapists/dashboard");
        return;
      }
      setSignInMessage(result.error ?? "Sign-in did not work.");
    } catch {
      setSignInMessage("Sign-in could not be completed. Try again.");
    } finally {
      setSignInBusy(false);
    }
  }

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setVerifyBusy(true);
    setVerifyMessage("");
    try {
      const response = await fetch("/therapists/api/auth/sign-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email") }),
      });
      const result = await response.json();
      setVerifyMessage(response.ok ? result.message : result.error);
    } catch {
      setVerifyMessage("The link could not be sent. Try again.");
    } finally {
      setVerifyBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      {linkError && (
        <p role="alert" className="mt-4 rounded border px-3 py-2">
          That email link did not work. Links work only once and they expire.
          Send yourself a fresh one below, or sign in with your password.
        </p>
      )}

      <form className="mt-4 space-y-3" onSubmit={signIn}>
        <h2 className="text-xl font-semibold">Sign in</h2>
        <label className="block">
          Your email
          <input
            className="block min-h-[44px] w-full rounded border px-3 dark:bg-neutral-900"
            type="email"
            name="email"
            autoComplete="email"
            maxLength={254}
            required
          />
        </label>
        <label className="block">
          Your password
          <input
            className="block min-h-[44px] w-full rounded border px-3 dark:bg-neutral-900"
            type="password"
            name="password"
            autoComplete="current-password"
            required
          />
        </label>
        <button className="min-h-[44px] rounded border px-4" disabled={signInBusy}>
          Sign in
        </button>
        <p role="status">{signInMessage}</p>
      </form>

      <form className="space-y-3 border-t pt-6" onSubmit={verify}>
        <h2 className="text-xl font-semibold">New here, or no password yet?</h2>
        <p>
          Enter your email and we will send a verification link from MindCheck
          Tools. Click it and you will come back here to create your password.
        </p>
        <label className="block">
          Your email
          <input
            className="block min-h-[44px] w-full rounded border px-3 dark:bg-neutral-900"
            type="email"
            name="email"
            autoComplete="email"
            maxLength={254}
            required
          />
        </label>
        <button className="min-h-[44px] rounded border px-4" disabled={verifyBusy}>
          Send verification link
        </button>
        <p role="status">{verifyMessage}</p>
      </form>
    </div>
  );
}
