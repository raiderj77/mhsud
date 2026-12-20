import { SITE_URL } from "@/lib/metadata";
import { therapistSnapshot, type Therapist } from "@/lib/therapists";
import { registryDisplay, availabilityFreshness, modalityDisplay, specialtyFeeDisplay, verificationReceipt } from "@/lib/professionalCore.mjs";
import { profilePhotoUrl, type PublicProfile } from "@/lib/professionalServer";
import { LICENSE_NOTE, REGISTRY_URL, therapistPath } from "@/lib/therapistsCore.mjs";
import { ProfileContact, ProfileShare } from "./ProfileActions";

export function ContactCard({ profile }: { profile: PublicProfile }) {
  const availability = availabilityFreshness(profile);
  const modalities = modalityDisplay(profile);
  const feeRows = specialtyFeeDisplay(profile);
  return (
    <section className="mt-6 space-y-4 rounded-2xl border border-neutral-400 bg-white p-4 dark:bg-neutral-900 sm:p-6">
      <h2 className="text-xl font-semibold">Contact and availability</h2>
      <ProfileContact slug={profile.slug} phone={profile.phone} email={profile.public_email} website={profile.website} />
      {profile.bio && <p className="whitespace-pre-wrap break-words">{profile.bio}</p>}
      <div className="grid gap-3 sm:grid-cols-2">
      {([
        ["Specialties", profile.specialties],
        ["Treatment approaches", profile.approaches],
        ["Populations served", profile.populations],
      ] as const).map(([label, items]) => items.length > 0 && (
        <div key={label} className="rounded-xl border border-neutral-300 p-3 dark:border-neutral-700"><h3 className="font-medium">{label}</h3><ul className="list-disc pl-5">
          {items.map((item, index) => <li key={index}>{item}</li>)}
        </ul></div>
      ))}
      {profile.insurances.length > 0 && (
        <div className="rounded-xl border border-neutral-300 p-3 dark:border-neutral-700"><h3 className="font-medium">Insurance accepted</h3><ul className="list-disc pl-5">
          {profile.insurances.map((item, index) => <li key={index}>{item}</li>)}
        </ul></div>
      )}
      {profile.languages.length > 0 && (
        <div className="rounded-xl border border-neutral-300 p-3 dark:border-neutral-700"><h3 className="font-medium">Languages</h3><ul className="list-disc pl-5">
          {profile.languages.map((item, index) => <li key={index}>{item}</li>)}
        </ul></div>
      )}
      {modalities.length > 0 && (
        <div className="rounded-xl border border-neutral-300 p-3 dark:border-neutral-700"><h3 className="font-medium">Therapy specialties</h3><ul className="list-disc pl-5">
          {modalities.map(modality => (
            <li key={modality.id}>{modality.href
              ? <a className="underline" href={modality.href}>{modality.name}</a>
              : modality.name}</li>
          ))}
        </ul></div>
      )}
      {feeRows.length > 0 ? (
        <div className="rounded-xl border border-neutral-300 p-3 dark:border-neutral-700"><h3 className="font-medium">Fees by specialty</h3><ul className="list-disc pl-5">
          {feeRows.map(row => (
            <li key={row.modalityId}>{row.name} {row.amountLabel}{row.note && <> ({row.note})</>}</li>
          ))}
        </ul></div>
      ) : profile.session_fee && <p>Session fee {profile.session_fee}</p>}
      {profile.telehealth && <p>Offers telehealth</p>}
      {profile.in_person && <p>Offers in-person visits</p>}
      {profile.office_area && <p>Service area {profile.office_area}</p>}
      {profile.years_in_practice !== null && <p>Years in practice {profile.years_in_practice}</p>}
      {profile.education && <p>Education {profile.education}</p>}
      </div>
      {availability.state !== "none" && (
        <p><span className={availability.state === "fresh" && availability.label === "Accepting new patients"
          ? "inline-flex items-center rounded-full bg-navy px-3 py-1 text-sm font-medium text-white"
          : "inline-flex items-center rounded-full border border-neutral-400 px-3 py-1 text-sm font-medium"}>{availability.label}</span>
          {availability.confirmedLabel && (
            <span className="ml-2 text-sm text-neutral-600 dark:text-neutral-400">{availability.confirmedLabel}</span>
          )}</p>
      )}
    </section>
  );
}

/**
 * The one rendering of a provider's profile: the public profile page and the
 * dashboard edit screen both render this component, so what a provider sees
 * while editing is the profile visitors see. `profile` must already be shaped
 * for public view (contact details passed through visibleContact), exactly as
 * getProfileOverlay shapes it for the public page. `share` stays off outside
 * the public page so an owner viewing their own dashboard never records a
 * public profile view or share control.
 */
export function ProfilePresentation({ provider, profile, share = false }: {
  provider: Therapist;
  profile: PublicProfile | null;
  share?: boolean;
}) {
  const photo = profile && profilePhotoUrl(profile);
  // Owner-corrected display values win over the registry record; with no
  // override set these are the registry values verbatim.
  const display = registryDisplay(provider, profile);
  const receipt = profile && verificationReceipt(provider, profile);

  return (
    <>
      <header className="mt-3 rounded-2xl border border-neutral-400 bg-white p-5 dark:bg-neutral-900 sm:p-6">
        <div className="flex flex-wrap items-start gap-5">
          <div className="min-w-0 flex-1">
            <h1 className="break-words text-3xl font-bold">{provider.name}</h1>
            <p className="mt-2 text-lg text-neutral-800 dark:text-neutral-200">{provider.city}, California</p>
            {display.credential && <p className="mt-1 text-neutral-700 dark:text-neutral-300">{display.credential}</p>}
          </div>
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="" width={160} height={160} referrerPolicy="no-referrer"
              className="aspect-square rounded-lg object-cover" />
          )}
        </div>
      </header>
      {profile && <ContactCard profile={profile} />}
      {share && profile && <ProfileShare slug={provider.slug} url={`${SITE_URL}${therapistPath(provider.slug)}`} />}
      <section className="mt-6 rounded-2xl border border-neutral-400 bg-white p-4 dark:bg-neutral-900 sm:p-6">
        <h2 className="text-xl font-semibold">What the registry shows</h2>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-neutral-300 p-3 dark:border-neutral-700"><dt className="font-medium">Provider specialties</dt><dd>{provider.specialties.join(", ")}</dd></div>
          {display.credential && (
            <div className="rounded-xl border border-neutral-300 p-3 dark:border-neutral-700"><dt className="font-medium">Credentials on file</dt>
              <dd>{display.credential}
                {display.credentialSource === "clinician" && (
                  <>
                    {" "}<span className="text-sm text-neutral-600 dark:text-neutral-400">(provided by the clinician)</span>
                    {display.registryCredential && display.registryCredential !== display.credential && (
                      <span className="block text-sm text-neutral-600 dark:text-neutral-400">Registry record: {display.registryCredential}</span>
                    )}
                  </>
                )}
              </dd>
            </div>
          )}
          {profile && display.licenseNumbers && (
            <div className="rounded-xl border border-neutral-300 p-3 dark:border-neutral-700"><dt className="font-medium">{display.licenseSource === "clinician" ? "California license numbers" : "California license numbers reported to the registry"}</dt>
              <dd>{display.licenseNumbers}
                {display.licenseSource === "clinician" && (
                  <>
                    {" "}<span className="text-sm text-neutral-600 dark:text-neutral-400">(provided by the clinician)</span>
                    {display.registryLicenseNumbers && display.registryLicenseNumbers !== display.licenseNumbers && (
                      <span className="block text-sm text-neutral-600 dark:text-neutral-400">Reported to the registry: {display.registryLicenseNumbers}</span>
                    )}
                  </>
                )}
              </dd>
            </div>
          )}
          <div className="rounded-xl border border-neutral-300 p-3 dark:border-neutral-700"><dt className="font-medium">National Provider Identifier (NPI)</dt><dd>{provider.npi}</dd></div>
        </dl>
        <p className="mt-4">
          <span className={profile
            ? "inline-flex items-center rounded-full bg-navy px-3 py-1 text-sm font-medium text-white"
            : "inline-flex items-center rounded-full border border-neutral-400 px-3 py-1 text-sm font-medium"}>
            {profile ? "Claimed listing" : "Unclaimed listing"}
          </span>
        </p>
        <p className="mt-1 text-neutral-700 dark:text-neutral-300">{LICENSE_NOTE}</p>
        <p className="mt-3 text-neutral-700 dark:text-neutral-300">
          Confirm current license status before making an appointment. Contact the provider directly for availability and services.
        </p>
        <a href={`${REGISTRY_URL}/provider-view/${provider.npi}`} rel="noreferrer" className="mt-2 inline-flex min-h-[44px] items-center underline">
          View the source registry record
        </a>
        {therapistSnapshot.generatedAt && (
          <p className="text-sm text-neutral-600 dark:text-neutral-400">Data retrieved {therapistSnapshot.generatedAt}</p>
        )}
      </section>
      {receipt && (
        <section className="mt-6 rounded-2xl border border-neutral-400 bg-white p-4 dark:bg-neutral-900 sm:p-6">
          <h2 className="text-xl font-semibold">{receipt.title}</h2>
          <p className="mt-2">{receipt.basisLine}</p>
          <p className="mt-1">{receipt.sourceLine}.{" "}
            <a href={receipt.sourceUrl} rel="noreferrer" className="inline-flex min-h-[44px] items-center underline">{receipt.sourceLinkLabel}</a>
          </p>
          <p className="mt-1">{receipt.dateVerb} {receipt.dateLabel}</p>
          {receipt.cadenceLine && <p className="mt-1">{receipt.cadenceLine}</p>}
          {receipt.scopeLine && <p className="mt-1">{receipt.scopeLine}</p>}
        </section>
      )}
    </>
  );
}
