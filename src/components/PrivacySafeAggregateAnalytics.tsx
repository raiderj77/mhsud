"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { isPrivacySafeAggregateAnalyticsRoute } from "@/lib/routePolicies";

const UMAMI_SCRIPT_URL = "https://yfd-umami.vercel.app/script.js";
const UMAMI_WEBSITE_ID = "5169897b-f6ca-407c-89f8-3e051b261672";

type UmamiTracker = {
  track: (
    callback: (props: Record<string, unknown>) => Record<string, unknown>,
  ) => void;
};

function globalPrivacyControlIsActive(): boolean {
  if (typeof navigator === "undefined" || typeof document === "undefined") return true;
  return Boolean(
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl ||
      document.cookie.includes("empire_gpc=1"),
  );
}

export function filterPrivacySafeAggregateEvent(
  event: BeforeSendEvent,
): BeforeSendEvent | null {
  if (globalPrivacyControlIsActive()) return null;

  try {
    const url = new URL(event.url);
    if (!isPrivacySafeAggregateAnalyticsRoute(url.pathname)) return null;

    // Vercel receives only the allowlisted path. Query parameters and fragments
    // are never needed for aggregate visitor and page-view counts.
    url.search = "";
    url.hash = "";
    return { ...event, url: url.toString() };
  } catch {
    return null;
  }
}

function referringSiteOrigin(): string {
  try {
    return document.referrer ? new URL(document.referrer).origin : "";
  } catch {
    return "";
  }
}

function UmamiAggregateAnalytics({ pathname }: { pathname: string }) {
  const [scriptReady, setScriptReady] = useState(false);
  const lastTrackedPath = useRef<string | null>(null);

  // The self-hosted Umami runtime exists in the document only while this
  // component is mounted. The parent mounts it solely on the neutral
  // allowlist with Global Privacy Control off, and unmounting removes the
  // script again. SensitiveRouteLifecycle also removes it and forces a
  // clean document on any transition out of the allowlist.
  useEffect(() => {
    const script = document.createElement("script");
    script.src = UMAMI_SCRIPT_URL;
    script.defer = true;
    script.dataset.websiteId = UMAMI_WEBSITE_ID;
    // Automatic capture stays off. Page views are sent manually below so
    // the URL can be held to the bare allowlisted path, with no query
    // string or fragment, exactly like the Vercel event filter above.
    script.dataset.autoTrack = "false";
    script.onload = () => setScriptReady(true);
    document.head.appendChild(script);
    return () => {
      script.remove();
      setScriptReady(false);
    };
  }, []);

  useEffect(() => {
    if (!scriptReady || !pathname || lastTrackedPath.current === pathname) return;
    // Recheck the privacy signal at send time; the gate stays fail-closed.
    if (globalPrivacyControlIsActive()) return;
    const tracker = (window as Window & { umami?: UmamiTracker }).umami;
    if (!tracker) return;
    lastTrackedPath.current = pathname;
    tracker.track((props) => ({
      ...props,
      url: pathname,
      referrer: referringSiteOrigin(),
    }));
  }, [scriptReady, pathname]);

  return null;
}

export function PrivacySafeAggregateAnalytics() {
  const pathname = usePathname();
  const [privacyChecked, setPrivacyChecked] = useState(false);

  // Do not even mount the third-party runtime before the browser's privacy
  // signal is known. The event filter also rechecks it on every event.
  useEffect(() => {
    setPrivacyChecked(!globalPrivacyControlIsActive());
  }, []);

  // Avoid loading the analytics runtime at all on a direct sensitive visit.
  // beforeSend remains the final fail-closed gate for client-side navigation
  // from an allowlisted route to any excluded route.
  if (!privacyChecked || !isPrivacySafeAggregateAnalyticsRoute(pathname) || globalPrivacyControlIsActive()) return null;

  return (
    <>
      <Analytics beforeSend={filterPrivacySafeAggregateEvent} />
      <UmamiAggregateAnalytics pathname={pathname ?? ""} />
    </>
  );
}
