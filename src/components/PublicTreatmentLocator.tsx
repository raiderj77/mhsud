/**
 * Used on result pages for instruments held under a noncommercial rights
 * boundary (AUDIT, AUDIT-C, WHO-5). It points to the federal locator instead
 * of MindCheck Tools directories, which are planned to carry paid listings.
 */
export function PublicTreatmentLocator() {
  return (
    <nav aria-label="Public treatment locator" className="no-print card p-5 mb-5">
      <p className="text-sm text-neutral-700 dark:text-neutral-300">
        Looking for care in the United States? FindTreatment.gov is a free federal locator for mental health and substance use treatment.
      </p>
      <a
        href="https://findtreatment.gov"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-flex min-h-[44px] items-center underline"
      >
        Search FindTreatment.gov<span className="sr-only"> (opens in a new tab)</span>
      </a>
    </nav>
  );
}
