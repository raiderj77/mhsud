import type { Metadata } from "next";
import Link from "next/link";
import { createMetadata, breadcrumbJsonLd, SITE_URL } from "@/lib/metadata";
import { MODALITIES, modalityHref } from "@/lib/professionalCore.mjs";

const PAGE_URL = `${SITE_URL}/therapists/specialties`;

export const metadata: Metadata = createMetadata({
  path: "/therapists/specialties",
  title: "Therapy Specialties and Approaches | MindCheck Tools",
  description:
    "Plain-language explainers for the therapy approaches California providers list on MindCheck Tools, including EMDR, ACT, DBT, and CBT, so clients can read up before choosing a therapist.",
  keywords: ["therapy specialties", "types of therapy", "EMDR", "ACT therapy", "DBT", "CBT", "therapy approaches explained"],
  openGraph: {
    title: "Therapy Specialties and Approaches | MindCheck Tools",
    description: "Plain-language explainers for the therapy approaches providers list on MindCheck Tools.",
    url: PAGE_URL,
    type: "website",
  },
});

export default function SpecialtiesIndexPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd([
            { name: "Home", url: SITE_URL },
            { name: "Therapists", url: `${SITE_URL}/therapists` },
            { name: "Therapy specialties", url: PAGE_URL },
          ])),
        }}
      />
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-bold">Therapy specialties and approaches</h1>
        <p className="mt-3 text-neutral-700 dark:text-neutral-300">
          Providers in the MindCheck Tools directory pick their specialties from the list below.
          The approaches with a guide link to a plain-language explainer: what the approach is,
          what a session is like, and how to tell whether it might fit what you are looking for.
          The rest are listed so you can recognize them on a profile; explainers are added over time.
        </p>
        <ul className="mt-6 space-y-2">
          {MODALITIES.map(modality => {
            const href = modalityHref(modality);
            return (
              <li key={modality.id} className="rounded-lg border border-neutral-400 p-3">
                {href
                  ? <Link className="font-medium underline" href={href}>{modality.name}</Link>
                  : <span className="font-medium">{modality.name}</span>}
                {href && <span className="text-sm text-neutral-600 dark:text-neutral-400"> — read the guide</span>}
              </li>
            );
          })}
        </ul>
        <p className="mt-6">
          <Link className="underline" href="/therapists">Find a California therapist</Link>
        </p>
      </div>
    </>
  );
}
