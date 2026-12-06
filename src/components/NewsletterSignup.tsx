"use client";

import { useState } from "react";
import Link from "next/link";

/**
 * MindCheck Tools educational newsletter signup.
 *
 * Placement rule (AGENTS.md, Email): this form is only used on
 * non-sensitive pages (home, About, educational guides). It is never
 * placed on screener, result, or crisis pages, and it must never be
 * combined with health state: the submission carries an email address
 * and a fixed generic source label only. No page path, screener, score,
 * or visit information is sent.
 *
 * The form posts to the same-origin /api/newsletter-signup route, which
 * stores the address in the fleet subscriber list (see that route for
 * the storage contract). The newsletter itself is educational only and
 * is held until a subscriber base exists; no welcome email is sent.
 */

type Status = "idle" | "submitting" | "done" | "already" | "error";

export default function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting" || status === "done") return;
    setStatus("submitting");
    try {
      const response = await fetch("/api/newsletter-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), website: honeypot }),
      });
      if (response.status === 201) setStatus("done");
      else if (response.status === 409) setStatus("already");
      else setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section
      className="card p-6 sm:p-8"
      aria-label="Subscribe to the MindCheck Tools educational newsletter"
    >
      <h2 className="font-serif text-xl sm:text-2xl font-bold text-neutral-900 dark:text-neutral-50 mb-3">
        Get the educational newsletter
      </h2>
      <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed mb-3">
        Occasional educational emails about mental health, substance use, and
        recovery support: new guides, screening explainers, and practical
        resources. Education only. It is not medical or clinical advice and
        not a substitute for professional care.
      </p>
      <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed mb-5">
        We collect your email address only. A signup is never connected to a
        screening you take, your answers, or your scores, and we do not
        record which pages you visited. See the{" "}
        <Link
          href="/privacy"
          className="underline text-sage-600 dark:text-sage-400 hover:text-sage-800 dark:hover:text-sage-300"
        >
          Privacy Policy
        </Link>
        .
      </p>
      {status === "done" ? (
        <p role="status" className="text-sm font-semibold text-sage-700 dark:text-sage-300">
          You are on the list. The newsletter is new, so the first issue goes
          out once there are enough subscribers to send to. No welcome email
          is sent today.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3">
          <label className="sr-only" htmlFor="newsletter-signup-email">
            Email address
          </label>
          <input
            id="newsletter-signup-email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="flex-1 rounded-xl border border-sand-300 dark:border-neutral-600 bg-white dark:bg-night-700 px-4 py-2.5 text-sm text-neutral-800 dark:text-neutral-100"
          />
          <div aria-hidden="true" className="hidden">
            <label>
              Leave this field empty
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(event) => setHoneypot(event.target.value)}
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={status === "submitting"}
            className="rounded-xl bg-sage-600 hover:bg-sage-700 text-white text-sm font-semibold px-5 py-2.5 transition-colors disabled:opacity-60"
          >
            {status === "submitting" ? "Joining..." : "Join the list"}
          </button>
        </form>
      )}
      {status === "already" ? (
        <p role="status" className="text-sm mt-3 text-neutral-600 dark:text-neutral-300">
          That email is already on the list.
        </p>
      ) : null}
      {status === "error" ? (
        <p role="alert" className="text-sm mt-3 text-crisis-600 dark:text-crisis-400">
          Something went wrong. Please try again.
        </p>
      ) : null}
    </section>
  );
}
