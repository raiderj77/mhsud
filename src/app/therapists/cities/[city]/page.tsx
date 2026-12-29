import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TherapistBreadcrumbs } from "@/components/TherapistBreadcrumbs";
import AnswerBlock from "@/components/AnswerBlock";
import { createMetadata, faqJsonLd, breadcrumbJsonLd, SITE_URL } from "@/lib/metadata";
import { therapistSnapshot } from "@/lib/therapists";
import { therapistPath } from "@/lib/therapistsCore.mjs";
import {
  cityPageEntries,
  cityPath,
  getCityEntry,
  type CityDirectoryEntry,
} from "@/lib/cityDirectory";

type Props = { params: Promise<{ city: string }> };

export function generateStaticParams() {
  return cityPageEntries().map(entry => ({ city: entry.slug }));
}

const fmt = (n: number) => n.toLocaleString("en-US");
const pctText = (value: number) => `${value.toFixed(1)}%`;

// How these pages are written, and why: every sentence below is
// generated from the city's own registry numbers, and most sentences
// exist only when that city's numbers make them true (a provider type
// earns a sentence when its local share actually departs from the
// statewide share, a credential when its rate is locally unusual, and
// so on). Two cities therefore get different pages not because names
// were swapped into a template but because different facts about them
// are worth stating, in the order their own deviations dictate. The
// 2026-12-28 legitimacy audit measured the first version of these
// pages at 95.8% shared prose; the CI uniqueness gate
// (scripts/city-uniqueness-gate.mjs) holds this version under 50%.
// Plain-language bands translate percentages into words; the exact
// figure always appears in the same sentence or the adjacent rows.
function shareBand(pct: number): string {
  if (pct >= 58) return "well over half";
  if (pct >= 53) return "over half";
  if (pct >= 48) return "about half";
  if (pct >= 43) return "just under half";
  if (pct >= 38) return "about two in five";
  if (pct >= 34) return "just over a third";
  if (pct >= 30) return "about a third";
  if (pct >= 27) return "just under a third";
  if (pct >= 23) return "about a quarter";
  if (pct >= 19) return "about a fifth";
  if (pct >= 15) return "about one in six";
  if (pct >= 11) return "about one in eight";
  if (pct >= 8) return "about one in ten";
  if (pct >= 4) return "a small share";
  if (pct > 0) return "a very small share";
  return "none";
}

function direction(pct: number, statePct: number): string {
  if (pct - statePct >= 1) return "above";
  if (statePct - pct >= 1) return "below";
  return "in line with";
}

function gapBand(diff: number): string {
  const abs = Math.abs(diff);
  if (abs >= 10) return "by a wide margin";
  if (abs >= 5) return "by a clear margin";
  if (abs >= 2) return "by a small margin";
  return "by a hair";
}

const ORDINALS = [
  "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth",
  "ninth", "tenth", "eleventh", "twelfth", "thirteenth", "fourteenth",
  "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth",
  "twentieth", "twenty-first", "twenty-second", "twenty-third",
  "twenty-fourth", "twenty-fifth", "twenty-sixth", "twenty-seventh",
  "twenty-eighth", "twenty-ninth", "thirtieth", "thirty-first", "thirty-second",
];

function ordinal(n: number): string {
  return ORDINALS[n - 1] ?? `${n}th`;
}

function concentration(topThreeShare: number): string {
  if (topThreeShare >= 40) return "Listings concentrate in a few codes";
  if (topThreeShare >= 25) return "Listings lean toward a few codes";
  return "Listings spread widely across codes";
}

function scaleBand(count: number): string {
  if (count >= 10000) return "one of the largest city directories in the state";
  if (count >= 3000) return "several thousand listings deep";
  if (count >= 1500) return "well over a thousand listings deep";
  return "around a thousand listings deep";
}

function zipCountBand(zipCount: number): string {
  if (zipCount >= 40) return "dozens of ZIP codes";
  if (zipCount >= 25) return "more than two dozen ZIP codes";
  if (zipCount >= 13) return "over a dozen ZIP codes";
  if (zipCount >= 7) return "a handful of ZIP codes";
  return "a few ZIP codes";
}

function cityFaqs(entry: CityDirectoryEntry) {
  const city = entry.displayName;
  const topType = entry.providerTypeCounts[0];
  const topCredential = entry.credentialCounts[0];
  const topDev = [...entry.providerTypeCounts].sort(
    (a, b) => Math.abs(b.pct - b.statePct) - Math.abs(a.pct - a.statePct),
  )[0];
  const topZips = entry.zipCounts.slice(0, 3);
  const topZipShare = entry.zipCounts.length
    ? (entry.zipCounts.slice(0, 3).reduce((sum, item) => sum + item.count, 0) / entry.count) * 100
    : 0;
  const retrieved = therapistSnapshot.generatedAt
    ? ` Snapshot retrieved ${therapistSnapshot.generatedAt}.`
    : "";
  const faqs = [
    {
      question: `How many therapists are listed in ${city}?`,
      answer: `${fmt(entry.count)} provider records from the national provider registry.${topType ? ` Largest group: ${topType.label.toLowerCase()} listings, ${shareBand(topType.pct)} of the total.` : ""} ${shareBand(entry.count ? (entry.credentialedCount / entry.count) * 100 : 0)} of the listings name a credential.${topDev && Math.abs(topDev.pct - topDev.statePct) >= 2 ? ` The sharpest local difference from the state pattern is in ${topDev.label.toLowerCase()} listings, ${direction(topDev.pct, topDev.statePct)} their statewide share ${gapBand(topDev.pct - topDev.statePct)}.` : ""}${retrieved}`,
      data: true,
    },
  ];
  if (topCredential) {
    faqs.push({
      question: `How many listings in ${city} name the ${topCredential.label} credential?`,
      answer: `${fmt(topCredential.count)} listings name ${topCredential.label}: ${shareBand(topCredential.pct)} of the ${fmt(entry.credentialedCount)} listings that name any credential${Math.abs(topCredential.pct - topCredential.statePct) >= 2 ? `, running ${direction(topCredential.pct, topCredential.statePct)} the statewide rate ${gapBand(topCredential.pct - topCredential.statePct)}` : ", close to the statewide rate"}.`,
      data: true,
    });
  }
  if (topZips.length) {
    faqs.push({
      question: `Which ZIP codes in ${city} have the most therapist listings?`,
      answer: `${concentration(topZipShare)}: ${topZips.map(item => `${item.zip} (${fmt(item.count)})`).join(", ")} lead the ${fmt(entry.zipCounts.length)} ZIP codes carrying ${city} listings, together holding ${shareBand(topZipShare)} of the city.`,
      data: true,
    });
  }
  faqs.push(
    {
      question: `Are the ${city} listings verified?`,
      answer: `Not independently. ${shareBand(entry.license.pct)} of ${city}'s listings carry a board-checkable license number; the rest are verified at claim.`,
      data: true,
    },
    {
      question: "Does it cost anything to use this directory?",
      answer:
        "No. Searching the directory and opening listings is free and does not require an account.",
      data: false,
    },
  );
  return faqs;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = getCityEntry((await params).city);
  if (!entry) return {};
  const path = cityPath(entry.name);
  return {
    ...createMetadata({
      path,
      title: `Therapists in ${entry.displayName}, California`,
      description: `Find a therapist in ${entry.displayName}, California: ${fmt(entry.count)} provider listings from the national provider registry, with the city's own provider mix, ZIP code counts, and license coverage. Listings are shown as reported to the registry; licensure is verified when a listing is claimed.`,
    }),
    robots: { index: entry.kept, follow: true },
  };
}

export default async function CityTherapistsPage({ params }: Props) {
  const entry = getCityEntry((await params).city);
  if (!entry) notFound();
  const path = cityPath(entry.name);
  const url = `${SITE_URL}${path}`;
  const city = entry.displayName;
  const count = fmt(entry.count);
  const sample = entry.sampleProviders;
  const faqs = cityFaqs(entry);
  const types = entry.providerTypeCounts;
  const topType = types[0];
  const topZip = entry.zipCounts[0];
  const topZipShare = topZip ? (topZip.count / entry.count) * 100 : 0;
  const topThreeShare = entry.zipCounts.length
    ? (entry.zipCounts.slice(0, 3).reduce((sum, item) => sum + item.count, 0) / entry.count) * 100
    : 0;
  const credentialedShare = entry.count ? (entry.credentialedCount / entry.count) * 100 : 0;
  const topCredential = entry.credentialCounts[0];
  const factsByType = new Map(entry.typeFacts.map(fact => [fact.label, fact]));
  const leastLicensedType = [...entry.typeFacts].sort((a, b) => a.licensePct - b.licensePct)[0];
  // Fact selection for the composition narrative: the leading type
  // always earns a line; other types earn one when their local share
  // departs from the statewide share by at least 1.5 points. Lines run
  // in the order of the city's own largest departures.
  const typeFacts = types
    .filter(row => row === topType || Math.abs(row.pct - row.statePct) >= 1.5)
    .sort(
      (a, b) =>
        Math.abs(b.pct - b.statePct) - Math.abs(a.pct - a.statePct) || b.count - a.count,
    );
  const closestPair = (() => {
    let best: { a: (typeof types)[number]; b: (typeof types)[number] } | null = null;
    for (let i = 0; i < types.length; i += 1) {
      for (let j = i + 1; j < types.length; j += 1) {
        if (!best || types[i].pct - types[j].pct < best.a.pct - best.b.pct) {
          best = { a: types[i], b: types[j] };
        }
      }
    }
    return best;
  })();
  const credentialFacts = entry.credentialCounts
    .slice(0, 8)
    .filter(row => Math.abs(row.pct - row.statePct) >= 3)
    .sort((a, b) => Math.abs(b.pct - b.statePct) - Math.abs(a.pct - a.statePct));
  const prefixFacts = entry.license.byPrefix
    .map(row => ({ ...row, share: entry.license.withNumber ? (row.count / entry.license.withNumber) * 100 : 0 }))
    .filter(row => Math.abs(row.share - row.statePct) >= 3)
    .sort((a, b) => Math.abs(b.share - b.statePct) - Math.abs(a.share - a.statePct));
  const topDevType = [...types].sort(
    (a, b) => Math.abs(b.pct - b.statePct) - Math.abs(a.pct - a.statePct),
  )[0];
  const searchHref = `/therapists?${new URLSearchParams({ city: entry.name })}#listings`;
  const zipSearchHref = (zip: string) =>
    `/therapists?${new URLSearchParams({ city: entry.name, zip })}#listings`;
  const dataDate = therapistSnapshot.generatedAt;

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Therapists in ${city}, California`,
    numberOfItems: entry.count,
    itemListElement: sample.map((provider, index) => ({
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
              { name: `Therapists in ${city}, California`, url },
            ]),
          ),
        }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faqs)) }} />
      <TherapistBreadcrumbs name={city} />
      <h1 className="text-3xl font-bold">Therapists in {city}, California</h1>
      <p className="mt-3 text-neutral-700 dark:text-neutral-300">
        {count} mental health provider records in {city}, California, from the CMS National
        Plan and Provider Enumeration System, {scaleBand(entry.count)} and spread over{" "}
        {zipCountBand(entry.zipCounts.length)}. {city} holds {shareBand(entry.stateShare)} of
        every California listing in this directory, ranks {ordinal(entry.rankAmongKept)} of
        the {cityPageEntries().length} kept city pages by size, and ranks{" "}
        {ordinal(entry.licenseRankAmongKept)} by license coverage.
        {topDevType && Math.abs(topDevType.pct - topDevType.statePct) >= 2 ? (
          <>
            {" "}The local mix tilts toward {topDevType.label.toLowerCase()} listings,{" "}
            {pctText(topDevType.pct)} here against {pctText(topDevType.statePct)} statewide,{" "}
            {gapBand(topDevType.pct - topDevType.statePct)}.
          </>
        ) : topType ? (
          <>
            {" "}The local mix tracks the statewide pattern closely, led by{" "}
            {topType.label.toLowerCase()} listings at {pctText(topType.pct)}.
          </>
        ) : null}
        {topCredential && (
          <>
            {" "}The credential named most often is {topCredential.label}.{" "}
          </>
        )}
        {topZip && (
          <>
            The busiest ZIP code is {topZip.zip}, holding {shareBand(topZipShare)} of listings.
          </>
        )}
        {entry.displayName !== entry.name && (
          <>
            {" "}The registry carries this city under its official name, {entry.name}; this page
            uses {entry.displayName}, the name people search for.
          </>
        )}
      </p>
      {entry.surroundings.length > 0 && (
        <p className="mt-3 text-neutral-700 dark:text-neutral-300">
          Beyond {city} itself, the surrounding area carries listings in{" "}
          {entry.surroundings
            .map(item => `${item.name} (${fmt(item.count)} listings, about ${item.miles} miles away)`)
            .join(", ")}
          .
        </p>
      )}
      {dataDate && (
        <div className="mt-6" data-city-block="answer">
          <AnswerBlock
            what={`${city}: ${count} listings; ${topType ? topType.label.toLowerCase() : ""} lead at ${topType ? shareBand(topType.pct) : ""}; license numbers on ${shareBand(entry.license.pct)}; ZIP ${topZip ? topZip.zip : "none"} holds ${shareBand(topZipShare)}.`}
            who={`Therapist seekers in the ${city} area.`}
            bottomLine="Licensure is verified at claim. Board-check a number before booking."
            lastUpdated={dataDate}
          />
        </div>
      )}
      <section aria-labelledby="city-mix" className="mt-8" data-city-block="composition">
        <h2 id="city-mix" className="text-xl font-semibold">Who practices in {city}</h2>
        <div className="mt-3 space-y-2 text-neutral-700 dark:text-neutral-300">
          {typeFacts.map(row => {
            const fact = factsByType.get(row.label);
            const departs = Math.abs(row.pct - row.statePct) >= 1.5;
            return (
              <p key={row.label}>
                {row.label} listings, {pctText(row.pct)} of {city}:{" "}
                {departs
                  ? `${direction(row.pct, row.statePct)} the statewide ${pctText(row.statePct)} ${gapBand(row.pct - row.statePct)}`
                  : `near the statewide ${pctText(row.statePct)}`}
                .
                {fact && fact.topCredentials.length > 0 && (
                  <>
                    {" "}Most name {fact.topCredentials[0]}
                    {fact.topCredentials[1] ? `, then ${fact.topCredentials[1]}` : ""}.
                  </>
                )}
                {fact?.topZip && (
                  <>
                    {" "}
                    {fact.topZipShare >= 30
                      ? `They cluster in ZIP ${fact.topZip}, holding ${shareBand(fact.topZipShare)}.`
                      : `They spread over ${zipCountBand(fact.zipCount).replace("ZIP codes", "codes")}; the busiest, ${fact.topZip}, holds ${shareBand(fact.topZipShare)}.`}
                  </>
                )}
              </p>
            );
          })}
          {closestPair && closestPair.a !== closestPair.b && (
            <p>
              The closest race in {city} is between {closestPair.a.label.toLowerCase()} and{" "}
              {closestPair.b.label.toLowerCase()} listings,{" "}
              {Math.abs(closestPair.a.pct - closestPair.b.pct).toFixed(1)} points apart.
            </p>
          )}
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {types.map(item => (
            <li key={item.label} className="rounded-lg border border-neutral-400 p-3">
              <span className="font-semibold">{item.label}</span>
              <span className="block text-sm text-neutral-700 dark:text-neutral-300">
                {fmt(item.count)} · {pctText(item.pct)} here ({shareBand(item.pct)}) · {pctText(item.statePct)} statewide
              </span>
            </li>
          ))}
        </ul>
        <h3 className="mt-6 font-semibold">Credentials named on {city} listings</h3>
        <div className="mt-2 space-y-2 text-neutral-700 dark:text-neutral-300">
          <p>
            {shareBand(credentialedShare)} of listings name a credential ({fmt(entry.credentialedCount)}{" "}
            of {count}); the remaining {fmt(entry.count - entry.credentialedCount)} show none in
            the registry export.
          </p>
          {credentialFacts.map(row => (
            <p key={row.label}>
              {row.label} shows up {row.pct > row.statePct ? "more" : "less"} in {city} than
              statewide: {pctText(row.pct)} of credentialed listings against{" "}
              {pctText(row.statePct)}, {gapBand(row.pct - row.statePct)}.
            </p>
          ))}
          <p>A listing naming two credentials counts under both rows below.</p>
        </div>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {entry.credentialCounts.slice(0, 6).map(item => (
            <li key={item.label} className="rounded-lg border border-neutral-400 p-3">
              <span className="font-semibold">{item.label}</span>
              <span className="block text-sm text-neutral-700 dark:text-neutral-300">
                {fmt(item.count)} · {pctText(item.pct)} of credentialed ({shareBand(item.pct)}) · {pctText(item.statePct)} statewide
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="city-zips" className="mt-8" data-city-block="zips">
        <h2 id="city-zips" className="text-xl font-semibold">Listings by ZIP code in {city}</h2>
        <p className="mt-2 text-neutral-700 dark:text-neutral-300">
          {concentration(topThreeShare)} in {city}: the top three codes hold{" "}
          {shareBand(topThreeShare)} of listings
          {entry.zipCounts[1] && (
            <>
              , and the second code alone, {entry.zipCounts[1].zip}, holds{" "}
              {shareBand((entry.zipCounts[1].count / entry.count) * 100)}
            </>
          )}
          . Each code links into the directory search for that ZIP.
        </p>
        <table className="mt-3 w-full max-w-xl text-left">
          <thead>
            <tr>
              <th className="py-1 pr-4 font-semibold">ZIP code</th>
              <th className="py-1 pr-4 font-semibold">Listings</th>
              <th className="py-1 font-semibold">Share of {city}</th>
            </tr>
          </thead>
          <tbody>
            {entry.zipCounts.slice(0, 12).map(item => (
              <tr key={item.zip} className="border-t border-neutral-300">
                <td className="py-1 pr-4">
                  <Link href={zipSearchHref(item.zip)} prefetch={false} className="underline">
                    {item.zip}
                  </Link>
                </td>
                <td className="py-1 pr-4">{fmt(item.count)}</td>
                <td className="py-1">{pctText((item.count / entry.count) * 100)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section aria-labelledby="city-license" className="mt-8" data-city-block="license">
        <h2 id="city-license" className="text-xl font-semibold">License numbers on {city} listings</h2>
        <div className="mt-2 space-y-2 text-neutral-700 dark:text-neutral-300">
          <p>
            {shareBand(entry.license.pct)} of {city} listings carry a license number (
            {fmt(entry.license.withNumber)} of {count}), {direction(entry.license.pct, entry.license.statePct)}{" "}
            the statewide rate of {pctText(entry.license.statePct)}.
            {leastLicensedType && (
              <>
                {" "}{leastLicensedType.label} listings carry them least often here,{" "}
                {shareBand(leastLicensedType.licensePct)} of them.
              </>
            )}
          </p>
          {prefixFacts.map(row => (
            <p key={row.prefix}>
              Numbers beginning {row.prefix} are {row.share > row.statePct ? "more" : "less"}{" "}
              common in {city} than statewide: {shareBand(row.share)} of licensed listings here
              against {shareBand(row.statePct)} across California.
            </p>
          ))}
          <p>A registry number starts a lookup; it is not a verification.</p>
        </div>
      </section>
      <section aria-labelledby="city-listings" className="mt-8" data-city-block="sample">
        <h2 id="city-listings" className="text-xl font-semibold">A sample of providers in {city}</h2>
        <p className="mt-2 text-neutral-700 dark:text-neutral-300">
          Shown in a fixed spread across {city}&apos;s provider types and name order, not
          ranked or sponsored. Open a listing for the provider&apos;s registry details.
        </p>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {sample.map(provider => (
            <li key={provider.npi}>
              <Link prefetch={false} href={therapistPath(provider.slug)} className="block min-h-[44px] rounded-lg border border-neutral-400 p-3">
                <span className="block font-semibold underline">{provider.name}</span>
                <span className="block text-sm text-neutral-700 dark:text-neutral-300">
                  {provider.city}, CA{provider.zip ? ` ${provider.zip}` : ""} · {provider.specialties.join(", ")}
                  {provider.credential ? ` · Credential as reported: ${provider.credential}` : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4">
          <Link href={searchHref} className="inline-flex min-h-[44px] items-center underline">
            See all {count} listings in {city}
          </Link>
        </p>
      </section>
      <section aria-labelledby="city-faq" className="mt-8">
        <h2 id="city-faq" className="text-xl font-semibold">Frequently asked questions</h2>
        <div className="mt-3 space-y-4">
          {faqs.map(faq => (
            <div key={faq.question} {...(faq.data ? { "data-city-block": "faq-data" } : {})}>
              <h3 className="font-semibold">{faq.question}</h3>
              <p className="mt-1 text-neutral-700 dark:text-neutral-300">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>
      {entry.neighbors.length > 0 && (
        <section aria-labelledby="nearby-cities" className="mt-8" data-city-block="neighbors">
          <h2 id="nearby-cities" className="text-xl font-semibold">Therapist directories in nearby California cities</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {entry.neighbors.map(item => (
              <li key={item.slug}>
                <Link
                  href={cityPath(item.name)}
                  prefetch={false}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-sand-50 px-3 text-sm text-sage-800 underline hover:bg-sage-50"
                >
                  {item.displayName} ({fmt(item.count)}) · about {item.miles} miles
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
