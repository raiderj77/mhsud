interface AnswerBlockProps {
  what: string
  who: string
  bottomLine: string
  lastUpdated: string
}

export default function AnswerBlock({ what, who, bottomLine, lastUpdated }: AnswerBlockProps) {
  return (
    <section
      aria-labelledby="quick-answer-label"
      className="answer-block overflow-hidden rounded-xl border border-sand-200 dark:border-neutral-700 bg-white dark:bg-night-900 shadow-sm mb-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-sand-200 dark:border-neutral-700 bg-sand-50 dark:bg-night-800 px-5 py-3">
        <p
          id="quick-answer-label"
          className="text-base font-semibold text-neutral-900 dark:text-neutral-100"
        >
          Quick answer
        </p>
      </div>
      <dl className="grid grid-cols-1 md:grid-cols-3 gap-5 px-5 py-5 ">
        <div>
          <dt className="block text-xs font-semibold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1">
            What is this?
          </dt>
          <dd className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300 m-0">{what}</dd>
        </div>
        <div className="md:border-l md:border-sand-200 md:dark:border-neutral-700 md:pl-5">
          <dt className="block text-xs font-semibold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1">
            Who is it for?
          </dt>
          <dd className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300 m-0">{who}</dd>
        </div>
        <div className="md:border-l md:border-sand-200 md:dark:border-neutral-700 md:pl-5">
          <dt className="block text-xs font-semibold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1">
            Bottom line
          </dt>
          <dd className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300 m-0">{bottomLine}</dd>
        </div>
      </dl>
      <time
        dateTime={lastUpdated}
        className="block border-t border-sand-200 dark:border-neutral-700 px-5 py-3 text-right text-xs text-neutral-600 dark:text-neutral-300"
      >
        Last updated:{' '}
        {new Date(lastUpdated).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          // Date-only review values represent a calendar date, not an instant.
          // UTC prevents western time zones from displaying the previous day.
          timeZone: 'UTC',
        })}
      </time>
    </section>
  )
}
