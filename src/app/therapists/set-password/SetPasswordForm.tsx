"use client";

import { useState, type FormEvent } from "react";

export default function SetPasswordForm({ formError = false }: { formError?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("confirm") ?? "");
    if (password !== confirm) {
      setMessage("The two passwords do not match.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/therapists/api/auth/set-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json();
      if (response.ok) {
        window.location.assign("/therapists/dashboard");
        return;
      }
      setMessage(result.error ?? "That password could not be saved.");
    } catch {
      setMessage("That password could not be saved. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="mt-4 space-y-3" method="post" action="/therapists/api/auth/set-password" onSubmit={submit}>
      {formError && (
        <p role="alert" className="rounded border px-3 py-2">
          That password could not be saved. Make sure the two passwords
          match and use at least 10 characters.
        </p>
      )}
      <label className="block">
        New password
        <input
          className="block min-h-[44px] w-full rounded border px-3 dark:bg-neutral-900"
          type="password"
          name="password"
          autoComplete="new-password"
          minLength={10}
          required
        />
      </label>
      <label className="block">
        Type it again
        <input
          className="block min-h-[44px] w-full rounded border px-3 dark:bg-neutral-900"
          type="password"
          name="confirm"
          autoComplete="new-password"
          minLength={10}
          required
        />
      </label>
      <p className="text-sm">At least 10 characters. Nothing fancier than that.</p>
      <button className="min-h-[44px] rounded border px-4" disabled={busy}>
        Save password
      </button>
      <p role="status">{message}</p>
    </form>
  );
}
