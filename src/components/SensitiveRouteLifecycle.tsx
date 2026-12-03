"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { publicSectionHash } from "@/lib/publicSectionNavigation";
import {
  isPrivacySafeAggregateAnalyticsRoute,
  isSensitiveRoute,
} from "@/lib/routePolicies";

const VERCEL_ANALYTICS_SCRIPT_SELECTOR = [
  'script[data-sdkn^="@vercel/analytics"]',
  'script[src*="/_vercel/insights/script.js"]',
  'script[src*="vercel-scripts.com/v1/script"]',
  'script[src*="yfd-umami.vercel.app/script.js"]',
].join(", ");

function removeVercelAnalyticsScripts(): boolean {
  const scripts = document.querySelectorAll<HTMLScriptElement>(
    VERCEL_ANALYTICS_SCRIPT_SELECTOR,
  );
  scripts.forEach((script) => script.remove());
  return scripts.length > 0;
}

function requiresCleanDocument(
  aggregateAllowed: boolean,
  previouslyAggregateAllowed: boolean | null,
  aggregateScriptRemoved: boolean,
): boolean {
  return !aggregateAllowed && (previouslyAggregateAllowed === true || aggregateScriptRemoved);
}

function cleanInternalDestination(destination: URL): string {
  destination.search = "";
  destination.hash = publicSectionHash(destination.pathname, destination.hash);
  return destination.href;
}

export function SensitiveRouteLifecycle() {
  const pathname = usePathname();
  const previousAggregateAllowed = useRef<boolean | null>(null);

  useEffect(() => {
    const sensitive = isSensitiveRoute(pathname);
    const aggregateAllowed = isPrivacySafeAggregateAnalyticsRoute(pathname);
    const previouslyAggregateAllowed = previousAggregateAllowed.current;
    previousAggregateAllowed.current = aggregateAllowed;
    const aggregateScriptRemoved = !aggregateAllowed && removeVercelAnalyticsScripts();

    // Aggregate analytics is limited to a small neutral-route allowlist.
    // Start a fresh document after any client-side transition out of that
    // allowlist. The stable SDK data attribute recognizes Vercel's current
    // same-origin hashed loader without depending on a deployment-specific URL.
    if (requiresCleanDocument(aggregateAllowed, previouslyAggregateAllowed, aggregateScriptRemoved)) {
      window.location.replace(pathname + publicSectionHash(pathname, window.location.hash));
      return;
    }

    if (aggregateAllowed) {
      const forceCleanExcludedNavigation = (event: MouseEvent) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) return;

        const target = event.target;
        const anchor = target instanceof Element ? target.closest<HTMLAnchorElement>("a[href]") : null;
        if (!anchor || anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return;

        const destination = new URL(anchor.href, window.location.href);
        if (
          destination.origin === window.location.origin &&
          !isPrivacySafeAggregateAnalyticsRoute(destination.pathname)
        ) {
          event.preventDefault();
          window.location.assign(cleanInternalDestination(destination));
        }
      };

      document.addEventListener("click", forceCleanExcludedNavigation, true);
      return () => document.removeEventListener("click", forceCleanExcludedNavigation, true);
    }

    if (!sensitive) {
      delete document.body.dataset.sensitiveRoute;
      document.body.classList.remove("print-approved");
      return;
    }

    document.body.dataset.sensitiveRoute = "true";

    // Remove sensitive responses cached by an older service worker before the
    // current network-only policy reached this browser.
    if ("caches" in window) {
      void caches.keys().then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith("mindcheck-tools-"))
            .map((name) => caches.delete(name)),
        ),
      );
    }

    // Only fixed public directory section names may survive. Query strings,
    // assessment fragments, and unknown directory fragments are always removed.
    const clearPrivateUrlState = () => {
      const currentPathname = window.location.pathname;
      if (!isSensitiveRoute(currentPathname)) return;
      if (window.location.search || window.location.hash) {
        window.history.replaceState(window.history.state, "", currentPathname + publicSectionHash(currentPathname, window.location.hash));
      }
    };
    clearPrivateUrlState();
    // Fragment-only navigation does not change usePathname or rerun this effect.
    window.addEventListener("hashchange", clearPrivateUrlState);
    window.addEventListener("popstate", clearPrivateUrlState);

    // Reload a sensitive page restored from the back-forward cache so private
    // in-memory state is not silently resurrected after history navigation.
    const resetAfterHistoryRestore = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", resetAfterHistoryRestore);

    return () => {
      window.removeEventListener("pageshow", resetAfterHistoryRestore);
      window.removeEventListener("hashchange", clearPrivateUrlState);
      window.removeEventListener("popstate", clearPrivateUrlState);
      delete document.body.dataset.sensitiveRoute;
      document.body.classList.remove("print-approved");
    };
  }, [pathname]);

  return null;
}
