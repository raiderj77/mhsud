export function CrisisBanner() {
  const crisisLinkClass =
    "inline-flex min-h-[44px] items-center rounded font-semibold underline underline-offset-2 hover:text-amber-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 dark:hover:text-amber-50";

  return (
    <aside
      aria-label="Clinical disclaimer and crisis support"
      className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm leading-snug text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-0">
          <p className="flex-1 basis-[230px]">
            Educational screening, not a diagnosis or treatment. <strong>Immediate danger?</strong> Call your local emergency services.
          </p>
          <div className="flex flex-wrap items-center gap-x-3">
            <span className="font-medium">U.S. crisis resources:</span>
            <a
            href="tel:988"
            className={crisisLinkClass}
            aria-label="call 988, the United States 988 Suicide and Crisis Lifeline"
          >
            call 988
          </a>
            <a
            href="sms:988"
            className={crisisLinkClass}
            aria-label="text 988, the United States 988 Suicide and Crisis Lifeline"
          >
            text 988
          </a>
          </div>
          <span className="inline-flex flex-wrap items-center gap-x-1"><span>Outside the U.S.:</span> <a
            href="https://findahelpline.com/"
            target="_blank"
            rel="noopener noreferrer"
            className={crisisLinkClass}
            aria-label="find local crisis support by country and language through Find A Helpline"
          >
            find local crisis support
          </a></span>
        </div>
        <details className="border-t border-amber-200/80 dark:border-amber-800">
          <summary className="min-h-[44px] cursor-pointer rounded py-3 font-semibold underline underline-offset-2 focus-visible:outline focus-visible:outline-2">
            More crisis resources and screening limits
          </summary>
          <div className="space-y-1 pb-2">
            <p>This is not crisis counseling.</p>
            <p>U.S. Crisis Text Line: <a
            href="sms:741741"
            className={crisisLinkClass}
            aria-label="text HOME to 741741, the United States Crisis Text Line; type HOME to begin"
          >
            text HOME to 741741
          </a>.</p>
            <p>For U.S. treatment referral and information, call the <a
            href="tel:+18006624357"
            className={crisisLinkClass}
            aria-label="SAMHSA National Helpline at 1-800-662-4357, call for United States treatment referral and information"
          >
            SAMHSA National Helpline at 1-800-662-4357
          </a>.</p>
            <div className="flex flex-wrap items-center gap-x-4">
              <a
            href="https://988lifeline.org/get-help/"
            target="_blank"
            rel="noopener noreferrer"
            className={crisisLinkClass}
            aria-label="Official 988 help options, visit the official 988 Lifeline help page"
          >
            Official 988 help options
          </a>
            </div>
          </div>
        </details>
      </div>
    </aside>
  );
}
