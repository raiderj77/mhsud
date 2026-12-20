import Link from "next/link";
import { TherapistBreadcrumbs } from "@/components/TherapistBreadcrumbs";
import { notFound } from "next/navigation";
import { createMetadata, SITE_URL } from "@/lib/metadata";
import { getTherapist } from "@/lib/therapists";
import { registryDisplay } from "@/lib/professionalCore.mjs";
import { getProfileOverlay } from "@/lib/professionalServer";
import { therapistPath } from "@/lib/therapistsCore.mjs";
import { ProfilePresentation } from "../ProfileView";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const provider = getTherapist((await params).slug);
  if (!provider) notFound();
  const profile = await getProfileOverlay(provider.slug);
  const credential = profile ? registryDisplay(provider, profile).credential : "";
  const path = therapistPath(provider.slug);
  const image = { url: `${SITE_URL}${path}/card`, width: 1200, height: 630, alt: provider.name };
  return createMetadata({
    path,
    title: profile && credential
      ? `${provider.name}, ${credential}, ${provider.city}, CA`
      : `${provider.name}, ${provider.city}, CA`,
    description: `Public provider registry listing for ${provider.name} in ${provider.city}, California.`,
    ...(profile ? { openGraph: { images: [image] }, twitter: { images: [image] } } : {}),
  });
}

export default async function TherapistPage({ params }: Props) {
  const provider = getTherapist((await params).slug);
  if (!provider) notFound();
  const overlay = await getProfileOverlay(provider.slug);

  return (
    <article className="mx-auto w-full max-w-4xl px-4 py-8 text-neutral-900 dark:text-neutral-50">
      <TherapistBreadcrumbs name={provider.name} />
      <ProfilePresentation provider={provider} profile={overlay} share />
      {!overlay && <Link href={`/therapists/claim?provider=${encodeURIComponent(provider.slug)}`} className="mt-6 flex min-h-[44px] items-center rounded-2xl border border-neutral-400 bg-white px-4 py-3 font-medium underline dark:bg-neutral-900 sm:px-5">Claim this listing</Link>}
    </article>
  );
}
