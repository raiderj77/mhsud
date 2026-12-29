import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TherapistBreadcrumbs } from "@/components/TherapistBreadcrumbs";
import AnswerBlock from "@/components/AnswerBlock";
import { createMetadata, faqJsonLd, breadcrumbJsonLd, SITE_URL } from "@/lib/metadata";
import { therapistSnapshot } from "@/lib/therapists";
import { LICENSE_NOTE, therapistPath } from "@/lib/therapistsCore.mjs";
import {
  CITY_PAGE_MIN_LISTINGS,
  cityPageEntries,
  cityPath,
  getCityEntry,
  type CityDirectoryEntry,
} from "@/lib/cityDirectory";

const LISTING_PREVIEW = 30;

type Props = { params: Promise<{ city: string }> };

export function generateStaticParams() {
  return cityPageEntries().map(entry => ({ city: entry.slug }));
}

function cityFaqs(entry: CityDirectoryEntry) {
  const count = entry.count.toLocaleString("en-US");
  const retrieved = therapistSnapshot.generatedAt
    ? ` The registry snapshot this directory is built from was retrieved ${therapistSnapshot.generatedAt}.`
    : "";
  return [
    {
      question: `How many therapists are listed in ${entry.name}?`,
      answer: `This page lists ${count} provider records in ${entry.name}, California, drawn from the CMS National Plan and Provider Enumeration System, the national registry of health care providers.${retrieved}`,
    },
    {
      question: `Are the ${entry.name} listings verified?`,
      answer: `${LICENSE_NOTE} Check a provider's current license status and services before making an appointment.`,
    },
    {
      question: `How do I narrow down therapists in ${entry.name}?`,
      answer: `The directory search filters ${entry.name} listings by provider name, NPI number, ZIP code, and provider type (counselor, social worker, psychologist, or marriage and family therapist). Insurance, language, fee, telehealth, and availability details appear only on listings a provider has claimed.`,
    },
    {
      question: "Does it cost anything to use this directory?",
      answer:
        "No. Searching the directory and opening listings is free and does not require an account.",
    },
  ];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = getCityEntry((await params).city);
  if (!entry) return {};
  const path = cityPath(entry.name);
  return {
    ...createMetadata({
      path,
      title: `Therapists in ${entry.name}, California`,
      description: `Find a therapist in ${entry.name}, California: ${entry.count.toLocaleString("en-US")} provider listings from the national provider registry, searchable by name, ZIP code, and provider type. Listings are shown as reported to the registry; licensure is verified when a listing is claimed.`,
    }),
    robots: { index: entry.count >= CITY_PAGE_MIN_LISTINGS, follow: true },
  };
}

export default async function CityTherapistsPage({ params }: Props) {
  const entry = getCityEntry((await params).city);
  if (!entry) notFound();
  const path = cityPath(entry.name);
  const url = `${SITE_URL}${path}`;
  const count = entry.count.toLocaleString("en-US");
  const preview = entry.providers.slice(0, LISTING_PREVIEW);
  const faqs = cityFaqs(entry);
  const otherCities = cityPageEntries().filter(item => item.slug !== entry.slug).slice(0, 12);
  const searchHref = `/therapists?${new URLSearchParams({ city: entry.name })}#listings`;
  const dataDate = therapistSnapshot.generatedAt;

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Therapists in ${entry.name}, California`,
    numberOfItems: entry.count,
    itemListElement: preview.map((provider, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: provider.name,
      url: `${SITE_URL}${therapistPath(provider.slug)}`,
    })),
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 text-neutral-900 dark:text-neutral-50">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", url: SITE_URL },
              { name: "Therapists", url: `${SITE_URL}/therapists` },
              { name: `Therapists in ${entry.name}, California`, url },
            ]),
          ),
        }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faqs)) }} />
      <TherapistBreadcrumbs name={entry.name} />
      <h1 className="text-3xl font-bold">Therapists in {entry.name}, California</h1>
      <p className="mt-3 text-neutral-700 dark:text-neutral-300">
        This page lists {count} mental health provider records in {entry.name}, California,
        from the CMS National Plan and Provider Enumeration System. To find a therapist in{" "}
        {entry.name}, browse the listings below, or search the full directory by provider name,
        ZIP code, or provider type. Searching is free and does not require an account.
      </p>
      <p className="mt-3 text-neutral-700 dark:text-neutral-300">{LICENSE_NOTE}</p>
      {dataDate && (
        <div className="mt-6">
          <AnswerBlock
            what={`${count} provider listings in ${entry.name}, California, drawn from the national provider registry: ${entry.credentialCounts
              .map(item => `${item.count.toLocaleString("en-US")} listed as ${item.label}`)
              .join(", ")}.`}
            who={`People looking for a licensed therapist, counselor, psychologist, or social worker in ${entry.name} and the surrounding area.`}
            bottomLine="Listings are shown as reported to the registry and are not independently verified. Check current license status and services before making an appointment; licensure is verified when a provider claims a listing."
            lastUpdated={dataDate}
          />
        </div>
      )}
      <section aria-labelledby="by-type" className="mt-8">
        <h2 id="by-type" className="text-xl font-semibold">Listings by provider type</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {entry.credentialCounts.map(item => (
            <li key={item.label} className="rounded-lg border border-neutral-400 p-3">
              <span className="font-semibold">{item.label}</span>
              <span className="block text-sm text-neutral-700 dark:text-neutral-300">
                {item.count.toLocaleString("en-US")} listings in {entry.name}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="city-listings" className="mt-8">
        <h2 id="city-listings" className="text-xl font-semibold">Provider listings in {entry.name}</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {preview.map(provider => (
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
        <p className="mt-4">
          <Link href={searchHref} className="inline-flex min-h-[44px] items-center underline">
            See all {count} listings in {entry.name}
          </Link>
        </p>
      </section>
      <section aria-labelledby="city-faq" className="mt-8">
        <h2 id="city-faq" className="text-xl font-semibold">Frequently asked questions</h2>
        <div className="mt-3 space-y-4">
          {faqs.map(faq => (
            <div key={faq.question}>
              <h3 className="font-semibold">{faq.question}</h3>
              <p className="mt-1 text-neutral-700 dark:text-neutral-300">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>
      {otherCities.length > 0 && (
        <section aria-labelledby="other-cities" className="mt-8">
          <h2 id="other-cities" className="text-xl font-semibold">Therapist directories in other California cities</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {otherCities.map(item => (
              <li key={item.slug}>
                <Link
                  href={cityPath(item.name)}
                  prefetch={false}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-sand-50 px-3 text-sm text-sage-800 underline hover:bg-sage-50"
                >
                  {item.name} ({item.count.toLocaleString("en-US")})
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="mt-6">
        <Link href="/therapists" className="inline-flex min-h-[44px] items-center underline">
          Back to the California therapist directory
        </Link>
      </p>
    </div>
  );
}
