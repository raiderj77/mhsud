"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type ToolCategory =
  | "Depression & Mood"
  | "Anxiety & Stress"
  | "PTSD & Trauma"
  | "Substance Use & Addiction"
  | "Other Conditions"
  | "Stress, Burnout & Well-Being"
  | "Recovery Tools";

export interface Tool {
  href: string;
  title: string;
  description: string;
  source?: string;
  badge: string;
  time: string;
  questions: number | null;
  color: "sage";
  status: "live" | "coming";
  category: ToolCategory;
}

export interface TargetedScreening {
  href: string;
  title: string;
  description: string;
  badge: string;
}

/* ------------------------------------------------------------------ */
/*  Filter categories (tabs)                                           */
/* ------------------------------------------------------------------ */

const ALL_FILTER = "All" as const;
const TARGETED_FILTER = "Targeted Screenings" as const;

const FILTER_CATEGORIES = [
  ALL_FILTER,
  "Depression & Mood",
  "Anxiety & Stress",
  "PTSD & Trauma",
  "Substance Use & Addiction",
  "Other Conditions",
  "Stress, Burnout & Well-Being",
  "Recovery Tools",
  TARGETED_FILTER,
] as const;

type FilterCategory = (typeof FILTER_CATEGORIES)[number];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function matchesSearch(query: string, ...fields: string[]): boolean {
  const q = query.trim().toLowerCase();
  return fields.some((f) => f.toLowerCase().includes(q));
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export function ToolGrid({
  tools: allTools,
  toolCategories,
  targetedScreenings,
}: {
  tools: Tool[];
  toolCategories: ToolCategory[];
  targetedScreenings: TargetedScreening[];
}) {
  const tools = useMemo(() => allTools.filter((tool) => tool.badge !== "Information"), [allTools]);
  const informationTools = allTools.filter((tool) => tool.badge === "Information");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterCategory>("All");

  const isFiltering = search.trim() !== "" || activeFilter !== "All";

  /* Filtered main tools */
  const filteredTools = useMemo(() => {
    return tools.filter((t) => {
      if (activeFilter === TARGETED_FILTER) return false;
      if (activeFilter !== "All" && t.category !== activeFilter) return false;
      if (search.trim() && !matchesSearch(search, t.title, t.description, t.category)) return false;
      return true;
    });
  }, [tools, search, activeFilter]);

  /* Filtered targeted screenings */
  const filteredTargeted = useMemo(() => {
    return targetedScreenings.filter((t) => {
      if (activeFilter !== "All" && activeFilter !== TARGETED_FILTER) return false;
      if (search.trim() && !matchesSearch(search, t.title, t.description, "Targeted Screenings")) return false;
      return true;
    });
  }, [targetedScreenings, search, activeFilter]);

  // Information pages can match discovery search, but never appear as screeners.
  const filteredInformation = informationTools.filter((tool) =>
    activeFilter !== TARGETED_FILTER &&
    (activeFilter === ALL_FILTER || tool.category === activeFilter) &&
    matchesSearch(search, tool.title, tool.description, tool.category)
  );
  const interactiveResults = filteredTools.length + filteredTargeted.length;
  const totalResults = interactiveResults + filteredInformation.length;

  return (
    <>
      {/* ============ SELF-CHECK TOOLS SECTION ============ */}
      <section id="tools" aria-labelledby="tool-library-title" className="max-w-5xl mx-auto px-4 sm:px-6 pb-16">
        <div className="mb-8">
          <h2 id="tool-library-title" className="text-2xl sm:text-3xl tracking-tight font-bold text-neutral-900 dark:text-neutral-50 mb-2">
            Free Mental Health Tools and Information
          </h2>
          <p className="text-neutral-500 dark:text-neutral-400">
            Choose a screening tool or read an instrument information page. Interactive self-check answers and scores are processed locally and are not intentionally sent to MindCheck Tools.
          </p>
        </div>

        {/* Search bar */}
        <div className="mb-6">
          <label htmlFor="tool-search" className="sr-only">
            Search tools
          </label>
          <div className="relative flex items-center rounded-xl border border-neutral-300 bg-white px-3 focus-within:ring-2 focus-within:ring-sage-700 dark:border-neutral-700 dark:bg-night-800 dark:focus-within:ring-sage-300">
            <svg
              className="h-5 w-5 shrink-0 text-neutral-600 pointer-events-none"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input
              id="tool-search"
              type="search"
              role="searchbox"
              aria-label="Search tools by name, description, or category"
              placeholder="Search tools by topic or name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="min-h-[48px] w-full min-w-0 border-0 bg-transparent pl-3 pr-10 text-base text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-0"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-0.5 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-lg text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Filter tabs */}
        <p className="sr-only" role="status" aria-live="polite">
          {totalResults} {totalResults === 1 ? "result" : "results"} shown
        </p>

        <div className="mb-8" role="group" aria-label="Filter tools by category">
          <div className="flex flex-wrap gap-2">
            {FILTER_CATEGORIES.filter((cat) => targetedScreenings.length > 0 || cat !== TARGETED_FILTER).map((cat) => {
              const isActive = activeFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveFilter(cat)}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-sage-700 dark:focus:ring-sage-300 focus:ring-offset-2 dark:focus:ring-offset-night-900 ${
                    isActive
                      ? "bg-sage-700 text-white shadow-sm"
                      : "bg-sage-50 dark:bg-sage-950/30 text-sage-700 dark:text-sage-400 hover:bg-sage-100 dark:hover:bg-sage-950/50"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* No results */}
        {isFiltering && totalResults === 0 && (
          <div className="text-center py-12" role="status" aria-live="polite">
            <p className="text-neutral-500 dark:text-neutral-400 text-lg">
              No matching tools or information pages for &ldquo;{search.trim() || activeFilter}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveFilter("All");
              }}
              className="mt-3 min-h-[44px] px-3 text-sage-600 dark:text-sage-400 text-sm font-medium hover:underline"
            >
              Clear filters
            </button>
          </div>
        )}

        {!isFiltering ? (
          /* Default view: grouped by category */
          <div className="space-y-10">
            {toolCategories.map((category) => {
              const categoryTools = tools.filter((t) => t.category === category);
              if (categoryTools.length === 0) return null;
              return (
                <div key={category}>
                  <h3 className="font-serif text-lg font-semibold text-neutral-700 dark:text-neutral-300 mb-4">
                    {category}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {categoryTools.map((tool) => (
                      <ToolCard key={tool.href} tool={tool} headingLevel="h4" />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Filtered view: unified grid */
          interactiveResults > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredTools.map((tool) => (
                <ToolCard key={tool.href} tool={tool} />
              ))}
              {filteredTargeted.map((item) => (
                <TargetedCard key={item.href} item={item} />
              ))}
            </div>
          )
        )}
      </section>
      {filteredInformation.length > 0 && (
        <section aria-labelledby="restricted-instruments" className="max-w-5xl mx-auto px-4 sm:px-6 pb-20">
          <h2 id="restricted-instruments" className="font-serif text-heading font-bold mb-4">
            {isFiltering ? "Matching information pages" : "About restricted instruments"}
          </h2>
          <p className="mb-4">Information only: these pages have no questionnaire or score.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredInformation.map((tool) => <ToolCard key={tool.href} tool={tool} headingLevel="h3" />)}
          </div>
        </section>
      )}

      {/* ============ TARGETED SCREENINGS SECTION ============ */}
      {/* Show as separate section only in default (unfiltered) view */}
      {!isFiltering && targetedScreenings.length > 0 && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-20">
          <div className="mb-8">
            <h2 className="font-serif text-heading font-bold text-neutral-900 dark:text-neutral-50 mb-2">
              Screenings for Specific Groups
            </h2>
            <p className="text-neutral-500 dark:text-neutral-400">
              The same validated tools, with educational context tailored to your situation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {targetedScreenings.map((item) => (
              <TargetedCard key={item.href} item={item} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Card sub-components                                                */
/* ------------------------------------------------------------------ */

function ToolCard({
  tool,
  headingLevel = "h3",
}: {
  tool: Tool;
  headingLevel?: "h3" | "h4";
}) {
  const Heading = headingLevel;
  const content = (
    <>
      <div className="flex items-start justify-between mb-3">
        <div className="flex gap-2">
          <span className="badge bg-sage-50 dark:bg-sage-950/30 text-sage-700 dark:text-sage-400">
            {tool.badge}
          </span>
          {tool.status === "coming" && (
            <span className="badge bg-warm-50 dark:bg-warm-950/30 text-warm-700 dark:text-warm-400">
              Coming Soon
            </span>
          )}
        </div>
        <svg
          className="w-5 h-5 text-neutral-300 dark:text-neutral-600 group-hover:text-sage-500 transition-colors"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
        </svg>
      </div>
      <Heading className="font-serif font-semibold text-lg text-neutral-800 dark:text-neutral-100 mb-1.5 group-hover:text-sage-700 dark:group-hover:text-sage-400 transition-colors">
        {tool.title}
      </Heading>
      <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed mb-4">
        {tool.description}
      </p>
      {tool.source && (
        <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed -mt-2 mb-4">
          {tool.source}
        </p>
      )}
      <div className="flex gap-4 text-xs text-neutral-500 dark:text-neutral-400">
        <span>
          {tool.questions === null
            ? "No questionnaire"
            : `${tool.questions} ${tool.questions === 1 ? "question" : "questions"}`}
        </span>
        <span>{tool.time}</span>
        {tool.badge !== "Information" && <span>&#128274; Private</span>}
      </div>
    </>
  );

  if (tool.status === "coming") {
    return (
      <article className="card border-dashed p-6" aria-label={`${tool.title}, coming soon`}>
        {content}
      </article>
    );
  }

  return (
    <Link
      href={tool.href}
      className="card p-6 group transition-all hover:shadow-md hover:border-sage-300 dark:hover:border-sage-700"
    >
      {content}
    </Link>
  );
}

function TargetedCard({ item }: { item: TargetedScreening }) {
  return (
    <Link
      href={item.href}
      className="card p-5 group hover:shadow-md hover:border-sage-300 dark:hover:border-sage-700 transition-all"
    >
      <span className="badge bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-400 mb-3 inline-block">
        {item.badge}
      </span>
      <h3 className="font-serif font-semibold text-neutral-800 dark:text-neutral-100 mb-1.5 group-hover:text-sage-700 dark:group-hover:text-sage-400 transition-colors">
        {item.title}
      </h3>
      <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
        {item.description}
      </p>
    </Link>
  );
}
