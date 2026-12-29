import Link from "next/link";
import { TherapistBreadcrumbs } from "@/components/TherapistBreadcrumbs";
import { createMetadata, faqJsonLd, SITE_URL } from "@/lib/metadata";
import { cityPageEntries, cityPath } from "@/lib/cityDirectory";
import { getClaimedOverlays } from "@/lib/professionalServer";
import { registryProviders, therapistSnapshot } from "@/lib/therapists";
import { MODALITIES, basicSearchParams, detailFilterMode, hasDetailFilters, matchesDetailFilters, parseDetailFilters } from "@/lib/professionalCore.mjs";
import { activeZipPrefix, LICENSE_NOTE, matchesNpi, nameMatchScore, normalizeNpiQuery, REGISTRY_URL, SPECIALTIES, therapistPath } from "@/lib/therapistsCore.mjs";
import { isCanonicalCaliforniaCity } from "@/lib/caCities.mjs";

const PAGE_SIZE = 30;
const cities = [...new Set(registryProviders.map(provider => provider.city))].filter(isCanonicalCaliforniaCity);
const specialties = SPECIALTIES.map(item => item.label);

const cityCounts = new Map<string, number>();
const specialtyCounts = new Map<string, number>();
for (const provider of registryProviders) {
  cityCounts.set(provider.city, (cityCounts.get(provider.city) ?? 0) + 1);
  for (const specialty of provider.specialties) {
    specialtyCounts.set(specialty, (specialtyCounts.get(specialty) ?? 0) + 1);
  }
}

function topFilters(options: string[], counts: Map<string, number>) {
  return options
    .filter(option => counts.has(option))
    .sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0) || a.localeCompare(b))
    .slice(0, 5);
}

const browseGroups = [
  { label: "Top cities", filter: "city", options: topFilters(cities, cityCounts) },
  { label: "Specialties", filter: "specialty", options: topFilters(specialties, specialtyCounts) },
];

const featuredCityPages = cityPageEntries().slice(0, 24);

const cityItemListJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "California therapist directory pages by city",
  numberOfItems: featuredCityPages.length,
  itemListElement: featuredCityPages.map((entry, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: `Therapists in ${entry.name}, California`,
    url: `${SITE_URL}${cityPath(entry.name)}`,
  })),
};

const HUB_FAQS = [
  {
    question: "How do I find a licensed therapist in California?",
    answer:
      "Use the city directory pages or the search on this page to filter registry listings by city, ZIP code, provider name, or provider type, then open a listing for the provider's registry details. Listings are shown as reported to the national provider registry, so check a provider's current license status and services before making an appointment.",
  },
  {
    question: "Are the listings in this directory verified?",
    answer: LICENSE_NOTE,
  },
  {
    question: "Does it cost anything to search this directory?",
    answer:
      "No. Searching the directory and opening listings is free and does not require an account. Providers may claim a listing; claimed, license-verified profiles are a paid provider service, and claiming or paying never changes listing order.",
  },
];

export const metadata = createMetadata({
  path: "/therapists",
  title: "California Therapist Directory",
  description: "Search California therapist registry listings by provider name, NPI number, practice city, ZIP code, and provider specialty.",
  robots: { index: registryProviders.length > 0, follow: true },
});

type Search = {
  name?: string; npi?: string; zip?: string; city?: string; specialty?: string; page?: string;
  insurance?: string; language?: string; modality?: string; fee_min?: string; fee_max?: string;
  telehealth?: string; availability?: string;
};

export default async function TherapistsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const search = await searchParams;
  const nameQuery = (search.name ?? "").trim().slice(0, 80);
  const npiInput = (search.npi ?? "").trim().slice(0, 30);
  const npiQuery = normalizeNpiQuery(npiInput);
  const zipInput = (search.zip ?? "").trim().slice(0, 10);
  const zipPrefix = activeZipPrefix(zipInput);
  const city = cities.find(item => item === search.city) ?? "";
  const specialty = specialties.find(item => item === search.specialty) ?? "";
  let matches = registryProviders.filter(provider =>
    (!city || provider.city === city) &&
    (!specialty || provider.specialties.includes(specialty)) &&
    (!zipPrefix || (provider.zip ?? "").startsWith(zipPrefix))
  );
  if (npiQuery) {
    // An NPI identifies exactly one provider, so it wins over the name
    // field and the other filters.
    matches = registryProviders.filter(provider => matchesNpi(provider.npi, npiQuery));
  } else if (npiInput) {
    // Something was typed in the NPI field but it is not a full 10 digit
    // number, so no listing can match it.
    matches = [];
  } else if (nameQuery) {
    matches = matches
      .map(provider => ({ provider, score: nameMatchScore(provider.name, nameQuery) }))
      .filter(entry => entry.score > 0)
      .sort((a, b) => b.score - a.score ||
        a.provider.name.localeCompare(b.provider.name) ||
        a.provider.city.localeCompare(b.provider.city))
      .map(entry => entry.provider);
  }
  // Browsing order is the registry order. Claimed-profile completeness
  // (photo, bio, specialties, contact details) never changes public
  // ordering: claiming and paying never buy placement (protective audit
  // item A-9, 2026-12-04).
  // Detail filters run over claimed-profile overlay data only: insurance,
  // modality, language, fees, telehealth, and availability are details only
  // claimed providers supply, so while any of them is on, unclaimed listings
  // are hidden and the page says so with the claimed counts in scope.
  const overlays = await getClaimedOverlays();
  const detailFilters = parseDetailFilters(search);
  const detailActive = hasDetailFilters(detailFilters);
  // A failed overlay lookup (overlays === null) must never read as
  // "zero claimed profiles": in "unavailable" mode the detail filters
  // are not applied at all and the unfiltered listings show instead.
  const detailMode = detailFilterMode(overlays, detailFilters);
  const overlayBySlug = new Map((overlays ?? []).map(overlay => [overlay.slug, overlay]));
  const claimedInScope = matches.filter(provider => overlayBySlug.has(provider.slug)).length;
  if (detailMode === "applied") {
    matches = matches.filter(provider => {
      const overlay = overlayBySlug.get(provider.slug);
      return overlay !== undefined && matchesDetailFilters(overlay, detailFilters);
    });
  }
  const insuranceOptions = [...new Set((overlays ?? []).flatMap(overlay => overlay.insurances))].sort();
  const languageOptions = [...new Set((overlays ?? []).flatMap(overlay => overlay.languages))].sort();
  const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const requested = Number(search.page);
  const page = Number.isSafeInteger(requested) ? Math.max(1, Math.min(requested, pageCount)) : 1;
  const visible = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const noResultsMessage = detailMode === "applied"
    ? "No claimed profiles match these detail filters. Widen them, or clear the detail filters to see every listing."
    : npiQuery
      ? "No provider with that NPI number. Check the number, or try searching by name."
      : nameQuery && !npiInput
        ? "No providers match that name. Check the spelling, or try searching by last name only."
        : "No listings match these filters.";
  const selectClass = "mt-1 block min-h-[44px] w-full rounded-lg border border-neutral-400 bg-white px-3 text-neutral-900 dark:bg-neutral-900 dark:text-neutral-50";

  function pageLink(number: number) {
    const params = new URLSearchParams({ page: String(number) });
    if (nameQuery) params.set("name", nameQuery);
    if (npiInput) params.set("npi", npiInput);
    if (zipPrefix) params.set("zip", zipPrefix);
    if (city) params.set("city", city);
    if (specialty) params.set("specialty", specialty);
    if (detailFilters.insurance) params.set("insurance", detailFilters.insurance);
    if (detailFilters.language) params.set("language", detailFilters.language);
    if (detailFilters.modality) params.set("modality", detailFilters.modality);
    if (search.fee_min) params.set("fee_min", search.fee_min);
    if (search.fee_max) params.set("fee_max", search.fee_max);
    if (detailFilters.telehealth) params.set("telehealth", "1");
    if (detailFilters.availability) params.set("availability", detailFilters.availability);
    return `/therapists?${params}#listings`;
  }

  // The way out of a claimed-only dead end: drop every detail filter,
  // keep the basic search (name, NPI, ZIP, city, specialty) untouched.
  function clearDetailLink() {
    const params = basicSearchParams({ name: nameQuery, npi: npiInput, zip: zipPrefix, city, specialty });
    const query = params.toString();
    return query ? `/therapists?${query}#listings` : "/therapists#listings";
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 text-neutral-900 dark:text-neutral-50">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(cityItemListJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(HUB_FAQS)) }} />
      <TherapistBreadcrumbs />
      <h1 className="text-3xl font-bold">California therapist directory</h1>
      <p className="mt-3 text-neutral-700 dark:text-neutral-300">
        Browse individual provider records from the CMS National Plan and Provider Enumeration System.
        Specialty labels describe registry classifications. Check current license status and services
        before making an appointment.
      </p>
      <p className="mt-3 text-neutral-700 dark:text-neutral-300">{LICENSE_NOTE}</p>
      {therapistSnapshot.generatedAt && (
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
          <a href={REGISTRY_URL} rel="noreferrer" className="underline">Source registry</a>
          {" · "}Data retrieved {therapistSnapshot.generatedAt}
        </p>
      )}
      <p className="mt-3 text-neutral-700">
        Looking for a program? <Link href="/facilities" className="inline-flex min-h-[44px] items-center underline">Browse treatment centers</Link>.
      </p>
      {cities.length > 0 && (
        <section aria-labelledby="browse-therapists" className="mt-4 rounded-xl border border-sand-200 bg-white p-4">
          <h2 id="browse-therapists" className="font-semibold">Browse therapist listings</h2>
          {browseGroups.map(({ label, filter, options }) => options.length > 0 && (
            <div key={filter} className="mt-3">
              <h3 className="text-sm font-medium">{label}</h3>
              <ul className="flex flex-wrap gap-2">
                {options.map(option => (
                  <li key={option}>
                    <Link
                      href={filter === "city" ? cityPath(option) : `/therapists?${new URLSearchParams({ [filter]: option })}#listings`}
                      prefetch={false}
                      className="inline-flex min-h-[44px] items-center rounded-lg bg-sand-50 px-3 text-sm text-sage-800 underline hover:bg-sage-50"
                    >
                      {option}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
      {featuredCityPages.length > 0 && (
        <section aria-labelledby="city-pages" className="mt-4 rounded-xl border border-sand-200 bg-white p-4">
          <h2 id="city-pages" className="font-semibold">Therapist directory pages by city</h2>
          <p className="mt-2 text-sm text-neutral-700 dark:text-neutral-300">
            Each city page lists that city&apos;s provider records from the national registry, with counts by provider type.
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {featuredCityPages.map(entry => (
              <li key={entry.slug}>
                <Link
                  href={cityPath(entry.name)}
                  prefetch={false}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-sand-50 px-3 text-sm text-sage-800 underline hover:bg-sage-50"
                >
                  {entry.name} ({entry.count.toLocaleString()})
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {cities.length > 0 && (
        <form key={JSON.stringify([nameQuery, npiInput, zipInput, city, specialty, detailFilters, search.fee_min ?? "", search.fee_max ?? ""])} action="/therapists" method="get" className="mt-6 grid gap-4 sm:grid-cols-3">
          <label className="block font-medium sm:col-span-2">
            Provider name
            <input
              type="search"
              name="name"
              defaultValue={nameQuery}
              placeholder="Search by last name or full name"
              autoComplete="off"
              className={selectClass}
            />
          </label>
          <label className="block font-medium">
            NPI number
            <input
              type="text"
              name="npi"
              defaultValue={npiInput}
              placeholder="10-digit NPI number"
              inputMode="numeric"
              autoComplete="off"
              className={selectClass}
            />
          </label>
          <label className="block font-medium">
            ZIP code
            <input
              type="text"
              name="zip"
              defaultValue={zipInput}
              placeholder="For example 93940"
              inputMode="numeric"
              autoComplete="off"
              className={selectClass}
            />
          </label>
          <label className="block font-medium">
            Practice city
            <select name="city" defaultValue={city} className={selectClass}>
              <option value="">All cities</option>
              {cities.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="block font-medium">
            Specialty
            <select name="specialty" defaultValue={specialty} className={selectClass}>
              <option value="">All specialties</option>
              {specialties.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>
          <fieldset className="rounded-lg border border-neutral-400 p-3 sm:col-span-3">
            <legend className="px-1 font-medium">More filters (claimed profiles only)</legend>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block font-medium">
                Insurance
                <select name="insurance" defaultValue={detailFilters.insurance} className={selectClass}>
                  <option value="">Any insurance</option>
                  {insuranceOptions.map(item => <option key={item}>{item}</option>)}
                </select>
              </label>
              <label className="block font-medium">
                Language
                <select name="language" defaultValue={detailFilters.language} className={selectClass}>
                  <option value="">Any language</option>
                  {languageOptions.map(item => <option key={item}>{item}</option>)}
                </select>
              </label>
              <label className="block font-medium">
                Therapy specialty
                <select name="modality" defaultValue={detailFilters.modality} className={selectClass}>
                  <option value="">Any specialty</option>
                  {MODALITIES.map(modality => <option key={modality.id} value={modality.id}>{modality.name}</option>)}
                </select>
              </label>
              <label className="block font-medium">
                Fee at least (USD)
                <input type="number" name="fee_min" min={0} max={100000} defaultValue={search.fee_min ?? ""} className={selectClass} />
              </label>
              <label className="block font-medium">
                Fee at most (USD)
                <input type="number" name="fee_max" min={0} max={100000} defaultValue={search.fee_max ?? ""} className={selectClass} />
              </label>
              <label className="block font-medium">
                Availability
                <select name="availability" defaultValue={detailFilters.availability} className={selectClass}>
                  <option value="">Any availability</option>
                  <option value="accepting">Accepting new patients</option>
                  <option value="waitlist">Waitlist</option>
                  <option value="not_accepting">Not accepting new patients</option>
                </select>
              </label>
              <label className="flex min-h-[44px] items-center gap-2 font-medium">
                <input type="checkbox" name="telehealth" value="1" defaultChecked={detailFilters.telehealth} /> Offers telehealth
              </label>
            </div>
            <p className="mt-2 text-sm text-neutral-700 dark:text-neutral-300">
              These details come from providers who claimed their listings. While any of these filters is on,
              results show claimed profiles only and unclaimed listings are hidden.
            </p>
          </fieldset>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
            <button type="submit" className="min-h-[44px] rounded-lg bg-neutral-900 px-4 text-white dark:bg-neutral-100 dark:text-neutral-900">
              Search
            </button>
            <Link href="/therapists" className="inline-flex min-h-[44px] items-center px-2 underline">Clear search and filters</Link>
          </div>
        </form>
      )}
      <section className="mt-8" aria-labelledby="listings">
        <h2 id="listings" className="scroll-mt-20 text-xl font-semibold">Provider listings</h2>
        {detailMode === "applied" && (
          <p className="mt-2 rounded-lg border border-neutral-400 p-3">
            Detail filters are on, so these results are claimed profiles only: {claimedInScope} claimed
            {" "}{claimedInScope === 1 ? "profile is" : "profiles are"} in this search area, out of {(overlays ?? []).length} claimed
            {" "}in the whole directory. Unclaimed listings are hidden while detail filters are on.
          </p>
        )}
        {detailMode === "unavailable" && (
          <p className="mt-2 rounded-lg border border-neutral-400 p-3">
            Detail filters are unavailable right now, so these results show every listing that matches
            your search. The claimed-profile details behind those filters (insurance, language, fees,
            telehealth, and availability) could not be loaded.
          </p>
        )}
        {!cities.length ? <p className="mt-2">The registry snapshot has not been loaded yet.</p> : matches.length ? (
          <p className="mt-2">{`${matches.length.toLocaleString()} listings. Page ${page} of ${pageCount}.`}</p>
        ) : (
          <>
            <p className="mt-2">{noResultsMessage}</p>
            {detailActive && (
              <p className="mt-2">
                <Link href={clearDetailLink()} className="inline-flex min-h-[44px] items-center underline">
                  Clear the detail filters and keep this search
                </Link>
              </p>
            )}
            <section aria-labelledby="no-results-help" className="mt-4 rounded-xl border border-neutral-400 p-4">
              <h3 id="no-results-help" className="font-semibold">Other ways to find care</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>
                  <a href="https://findtreatment.gov" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center underline">FindTreatment.gov</a>
                  {" "}is the SAMHSA national locator for substance use and mental health treatment programs.
                </li>
                <li>Your county behavioral health department can connect you with local public programs and intake lines.</li>
                <li>
                  If you need help right now, call or text{" "}
                  <a href="tel:988" className="inline-flex min-h-[44px] items-center font-semibold underline">988</a>
                  {" "}(Suicide &amp; Crisis Lifeline, free and confidential, 24/7).
                </li>
              </ul>
            </section>
          </>
        )}
        {visible.length > 0 && (
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {visible.map(provider => (
              <li key={provider.npi}>
                <Link prefetch={false} href={therapistPath(provider.slug)} className="block min-h-[44px] rounded-lg border border-neutral-400 p-3">
                  <span className="block font-semibold underline">{provider.name}</span>
                  <span className="block text-sm text-neutral-700 dark:text-neutral-300">
                    {provider.city}, CA · {provider.specialties.join(", ")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {pageCount > 1 && (
          <nav aria-label="Provider listing pages" className="mt-4 flex flex-wrap gap-4">
            {page > 1 && <Link href={pageLink(page - 1)} className="inline-flex min-h-[44px] items-center underline">Previous page</Link>}
            {page < pageCount && <Link href={pageLink(page + 1)} className="inline-flex min-h-[44px] items-center underline">Next page</Link>}
          </nav>
        )}
      </section>
      <section aria-labelledby="directory-faq" className="mt-8">
        <h2 id="directory-faq" className="text-xl font-semibold">Frequently asked questions</h2>
        <div className="mt-3 space-y-4">
          {HUB_FAQS.map(faq => (
            <div key={faq.question}>
              <h3 className="font-semibold">{faq.question}</h3>
              <p className="mt-1 text-neutral-700 dark:text-neutral-300">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>
      <Link href="/therapists/pricing" className="mt-6 inline-flex min-h-[44px] items-center underline">Listing services and pricing</Link>
    </div>
  );
}
