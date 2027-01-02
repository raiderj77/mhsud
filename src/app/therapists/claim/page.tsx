import Link from "next/link";
import { createMetadata } from "@/lib/metadata";
import { isAssociateListing } from "@/lib/professionalCore.mjs";
import { getTherapist } from "@/lib/therapists";
import ClaimForm from "./ClaimForm";

export const metadata = {
  ...createMetadata({
    path: "/therapists/claim",
    title: "Claim a California Therapist Listing",
    description: "Start a claim for your own therapist directory listing.",
  }),
  robots: { index: false, follow: true },
};

export default async function ClaimPage({ searchParams }: { searchParams: Promise<{ provider?: string }> }) {
  const { provider } = await searchParams;
  const listing = provider ? getTherapist(provider) : undefined;
  const associate = listing ? isAssociateListing(listing) : false;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 text-neutral-900 dark:text-neutral-50">
      <Link className="underline" href="/therapists">California therapist directory</Link>
      <h1 className="mt-3 text-3xl font-bold">Claim your therapist listing</h1>
      {listing ? (
        <>
          <p className="mt-3">Listing for {listing.name} in {listing.city}, California.</p>
          {associate && (
            <p className="mt-3 text-neutral-700 dark:text-neutral-300">
              This listing is an associate registration. Associates are listed so every provider can be found in the directory,
              but an associate listing can only be claimed with proof of full licensure. Enter your full California license number
              in the form below. Manual review verifies it against the California board before any claim is approved, and a claim
              for this listing cannot be approved without it.
            </p>
          )}
          <p className="mt-3 text-neutral-700 dark:text-neutral-300">
            This form is for providers claiming their own listing. Enter the email you want to use for sign-in. A personal email is fine, and it stays private.
            All claims require manual review. Claims with a matching license number are verified first.
          </p>
          <p className="mt-3 text-neutral-700 dark:text-neutral-300">
            A listing that is claimed and passes the license check is shown as a Claimed + License Verified profile. Claiming and the license check are free. An optional profile administration service for claimed, license-verified listings is $15 a month or $150 a year, and checkout is closed pending attorney review. See{" "}
            <Link className="underline" href="/therapists/pricing">therapist listing services and pricing</Link>.
          </p>
          <ClaimForm slug={listing.slug} associate={associate} />
        </>
      ) : <p className="mt-3">Choose your listing from the directory to start a claim.</p>}
    </div>
  );
}
