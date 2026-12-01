"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { MODALITIES, profileStrength } from "@/lib/professionalCore.mjs";
import type { OwnerProfile } from "@/lib/professionalServer";

const control = "block min-h-[44px] w-full rounded border px-3 dark:bg-neutral-900";
const button = "min-h-[44px] rounded border px-4 disabled:opacity-60";

export function SignOutButton() {
  const [error, setError] = useState("");
  async function signOut(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      const response = await fetch("/therapists/api/auth/sign-out", { method: "POST" });
      if (!response.ok) throw new Error();
      window.location.replace("/therapists/sign-in");
    } catch {
      setError("Sign-out could not be completed. Try again.");
    }
  }

  return (
    <form onSubmit={signOut} action="/therapists/api/auth/sign-out" method="post">
      <button className={button}>Sign out</button>
      <p role="status">{error}</p>
    </form>
  );
}

export default function DashboardForm({ overlay, staleBefore }: { overlay: OwnerProfile; staleBefore: number }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [hasWebsite, setHasWebsite] = useState(Boolean(overlay.website));
  const [saved, setSaved] = useState(overlay);
  const [availabilityChoice, setAvailabilityChoice] = useState(overlay.availability_status ?? "");
  const [savedAvailability, setSavedAvailability] = useState(overlay.availability_status ?? "");
  const [modalityChoices, setModalityChoices] = useState<string[]>(overlay.modalities);
  const [feeRows, setFeeRows] = useState(() =>
    overlay.specialty_fees.map(row => ({ modality: row.modality, amount: String(row.amount), note: row.note })));
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const strength = profileStrength(saved);
  const availabilityConfirmedAt = saved.availability_confirmed_at ? Date.parse(saved.availability_confirmed_at) : null;
  const availabilityAgeDays = availabilityConfirmedAt !== null && Number.isFinite(availabilityConfirmedAt)
    ? Math.max(0, Math.floor((Date.now() - availabilityConfirmedAt) / 86_400_000)) : null;
  const needsConfirmation = Math.min(
    Date.parse(saved.fee_confirmed_at),
    saved.availability_confirmed_at ? Date.parse(saved.availability_confirmed_at) : 0,
  ) <= staleBefore;

  async function confirmDetails() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/therapists/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: overlay.slug, confirmDetails: true }),
      });
      if (!response.ok) throw new Error();
      setSaved(await response.json());
      setMessage("Fee and availability confirmed.");
      router.refresh();
    } catch {
      setMessage("Confirmation could not be saved. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function confirmAvailability() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/therapists/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: overlay.slug, confirmAvailability: true }),
      });
      if (!response.ok) throw new Error();
      setSaved(await response.json());
      setMessage("Availability confirmed.");
      router.refresh();
    } catch {
      setMessage("Availability confirmation could not be saved. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function uploadPhoto(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    form.set("slug", overlay.slug);
    setUploading(true);
    setUploadMessage("");
    try {
      const response = await fetch("/therapists/api/profile-photo", { method: "POST", body: form });
      if (!response.ok) throw new Error();
      const { path } = await response.json();
      setSaved(previous => ({ ...previous, photo_path: path }));
      setUploadMessage("Photo saved.");
      router.refresh();
    } catch {
      setUploadMessage("Photo upload failed. Choose a JPEG or PNG image up to 2 MB and try again.");
    } finally {
      setUploading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "");
    const lines = (name: string) => text(name).split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const website = text("website").trim();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/therapists/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: overlay.slug,
          phone: text("phone"),
          public_email: text("publicEmail"),
          show_phone: form.has("showPhone"),
          show_email: form.has("showEmail"),
          specialties: lines("specialties"),
          approaches: lines("approaches"),
          populations: lines("populations"),
          years_in_practice: text("years") === "" ? "" : Number(text("years")),
          education: text("education"),
          office_area: text("officeArea"),
          in_person: form.has("inPerson"),
          ...(website ? { website } : {}),
          bio: text("bio"),
          insurances: lines("insurances"),
          languages: lines("languages"),
          credential_override: text("credentialOverride"),
          license_override: text("licenseOverride"),
          modalities: modalityChoices,
          specialty_fees: feeRows.map(row => ({ modality: row.modality, amount: Number(row.amount), note: row.note })),
          sessionFee: text("sessionFee"),
          telehealth: form.has("telehealth"),
          // The status select only writes when the owner actually changed it,
          // so an unrelated save never disturbs the saved status; the legacy
          // on/off flag follows the status so both stay in step.
          ...(availabilityChoice !== savedAvailability ? {
            availability_status: availabilityChoice,
            acceptingNew: availabilityChoice === "accepting",
          } : {}),
        }),
      });
      const result = await response.json();
      if (response.ok) {
        setHasWebsite(Boolean(result.website));
        setSaved(result);
        setSavedAvailability(availabilityChoice);
        // Re-render the server components so the profile presentation above
        // this form shows the values just saved, not the page-load copy.
        router.refresh();
      }
      setMessage(response.ok ? "Listing saved." : result.error);
    } catch {
      setMessage("The listing could not be saved. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section aria-label="Profile strength">
        <p>Profile strength {strength.percent}%</p>
        <progress aria-label="Profile strength" max={100} value={strength.percent} />
        {strength.missing.length > 0 && <p>Missing {strength.missing.join(", ")}</p>}
      </section>
      {needsConfirmation && (
        <section aria-label="Confirm listing details">
          <p>Check your saved fee and availability. If both are current, confirm them here.</p>
          <button type="button" className={button} disabled={busy || uploading} onClick={confirmDetails}>Confirm saved fee and availability</button>
        </section>
      )}
      <form onSubmit={uploadPhoto} action="/therapists/api/profile-photo" method="post" encType="multipart/form-data">
        <fieldset disabled={busy || uploading} className="space-y-2">
          <label className="block">Public profile photo (JPEG or PNG, up to 2 MB)
            <input type="file" className={control} name="photo" accept="image/jpeg,image/png" required />
          </label>
          <p>Use an image you have permission to publish. Remove private metadata, such as location, before uploading.</p>
          <button className={button}>{saved.photo_path ? "Replace photo" : "Upload photo"}</button>
        </fieldset>
        <p role="status">{uploadMessage}</p>
      </form>
      <form onSubmit={submit} action="/therapists/api/profile" method="post">
      <fieldset disabled={busy || uploading} className="space-y-3">
        <label className="block">Public phone<input className={control} name="phone" type="tel" maxLength={32} defaultValue={overlay.phone} /></label>
        <label className="flex min-h-[44px] items-center gap-2"><input name="showPhone" type="checkbox" defaultChecked={overlay.show_phone} /> Show phone on public profile</label>
        <label className="block">Public email<input className={control} name="publicEmail" type="email" maxLength={254} defaultValue={overlay.public_email} /></label>
        <label className="flex min-h-[44px] items-center gap-2"><input name="showEmail" type="checkbox" defaultChecked={overlay.show_email} /> Show email on public profile</label>
        <label className="block">Website (HTTPS)<input className={control} name="website" type="url" maxLength={200} defaultValue={overlay.website} required={hasWebsite} pattern="https://.+" /></label>
        <label className="block">Bio<textarea className={control} name="bio" rows={5} maxLength={1200} defaultValue={overlay.bio} /></label>
        {([
          ["specialties", "Specialties"], ["approaches", "Treatment approaches"], ["populations", "Populations served"],
        ] as const).map(([name, label]) => (
          <label key={name} className="block">{label} (one per line, up to 12)
            <textarea className={control} name={name} rows={3} defaultValue={overlay[name].join("\n")} />
          </label>
        ))}
        <label className="block">Years in practice<input className={control} name="years" type="number" min={0} max={100} defaultValue={overlay.years_in_practice ?? ""} /></label>
        <label className="block">Education<input className={control} name="education" maxLength={240} defaultValue={overlay.education} /></label>
        <label className="block">Office service area<input className={control} name="officeArea" maxLength={120} defaultValue={overlay.office_area} /></label>
        <label className="block">Insurance accepted (one per line, up to 12)<textarea className={control} name="insurances" rows={4} defaultValue={overlay.insurances.join("\n")} /></label>
        <label className="block">Languages (one per line, up to 12)<textarea className={control} name="languages" rows={4} defaultValue={overlay.languages.join("\n")} /></label>
        <fieldset>
          <legend className="font-medium">Therapy specialties</legend>
          <p className="text-sm">Pick the approaches you offer. The ones with a guide link to a plain-language explainer for clients.</p>
          <div className="mt-2 grid gap-1 sm:grid-cols-2">
            {MODALITIES.map(modality => (
              <label key={modality.id} className="flex min-h-[44px] items-center gap-2">
                <input type="checkbox" checked={modalityChoices.includes(modality.id)}
                  onChange={event => setModalityChoices(previous => event.target.checked
                    ? [...previous, modality.id]
                    : previous.filter(id => id !== modality.id))} />
                {modality.name}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="font-medium">Fees by specialty</legend>
          <p className="text-sm">Charge a different rate for a specialty? Add a row per specialty. When rows are listed here, your public profile shows these fees instead of the single session fee below.</p>
          <div className="mt-2 space-y-2">
            {feeRows.map((row, index) => (
              <div key={index} className="flex flex-wrap items-end gap-2">
                <label className="block">Specialty
                  <select className={control} value={row.modality} aria-label="Fee specialty"
                    onChange={event => setFeeRows(previous => previous.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, modality: event.target.value } : item))}>
                    {MODALITIES.filter(modality => modality.id === row.modality ||
                      !feeRows.some(item => item.modality === modality.id)).map(modality => (
                      <option key={modality.id} value={modality.id}>{modality.name}</option>
                    ))}
                  </select>
                </label>
                <label className="block">Fee (USD)
                  <input className={control} type="number" min={1} max={10000} step="0.01" required value={row.amount} aria-label="Fee amount"
                    onChange={event => setFeeRows(previous => previous.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, amount: event.target.value } : item))} />
                </label>
                <label className="block">Note (optional)
                  <input className={control} type="text" maxLength={80} value={row.note} aria-label="Fee note"
                    onChange={event => setFeeRows(previous => previous.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, note: event.target.value } : item))} />
                </label>
                <button type="button" className={button} aria-label="Remove fee row"
                  onClick={() => setFeeRows(previous => previous.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>
              </div>
            ))}
          </div>
          <button type="button" className={`${button} mt-2`} disabled={feeRows.length >= MODALITIES.length}
            onClick={() => setFeeRows(previous => {
              const used = new Set(previous.map(row => row.modality));
              const next = MODALITIES.find(modality => !used.has(modality.id));
              return next ? [...previous, { modality: next.id, amount: "", note: "" }] : previous;
            })}>Add a specialty fee</button>
        </fieldset>
        <label className="block">Session fee<input className={control} name="sessionFee" maxLength={60} defaultValue={overlay.session_fee} />
          <span className="text-sm">Shown on your public profile when no fees by specialty are listed above.</span>
        </label>
        <label className="block">Credential shown on your profile<input className={control} name="credentialOverride" maxLength={80} defaultValue={overlay.credential_override ?? ""} />
          <span className="text-sm">If the registry shows an old credential, put the current one here. Leave blank to show the registry value.</span>
        </label>
        <label className="block">California license numbers shown on your profile<input className={control} name="licenseOverride" maxLength={120} defaultValue={overlay.license_override ?? ""} />
          <span className="text-sm">If the registry numbers are wrong or out of date, put the correct ones here, separated by commas. Leave blank to show the registry values.</span>
        </label>
        <label className="flex min-h-[44px] items-center gap-2"><input name="telehealth" type="checkbox" defaultChecked={overlay.telehealth} /> Offers telehealth</label>
        <label className="flex min-h-[44px] items-center gap-2"><input name="inPerson" type="checkbox" defaultChecked={overlay.in_person} /> Offers in-person visits</label>
        <label className="block">Availability status
          <select className={control} name="availabilityStatus" value={availabilityChoice} onChange={event => setAvailabilityChoice(event.target.value)}>
            <option value="">Not set</option>
            <option value="accepting">Accepting new patients</option>
            <option value="waitlist">Waitlist</option>
            <option value="not_accepting">Not accepting new patients</option>
          </select>
          <span className="text-sm">Shown on your public profile. Leaving it as Not set keeps the display you have now.</span>
        </label>
        {availabilityAgeDays !== null && availabilityConfirmedAt !== null && (
          <div>
            <p className="text-sm">
              Availability last confirmed {new Date(availabilityConfirmedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
              {" "}({availabilityAgeDays === 0 ? "today" : availabilityAgeDays === 1 ? "1 day ago" : `${availabilityAgeDays} days ago`}).
              {availabilityAgeDays > 90 && " It has been more than 90 days, so your public profile shows Availability not recently confirmed until you re-confirm."}
            </p>
            <button type="button" className={`${button} mt-2`} disabled={busy || uploading} onClick={confirmAvailability}>
              Re-confirm availability
            </button>
          </div>
        )}
        <button className={button}>Save listing</button>
      </fieldset>
      <p role="status">{message}</p>
      </form>
    </>
  );
}
