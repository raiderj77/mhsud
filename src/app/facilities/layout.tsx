import type { ReactNode } from "react";

/** A shared visual frame for the directory, not a change to its records or actions. */
export default function FacilitiesLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={[
        "min-w-0 bg-[linear-gradient(180deg,#f0eaf8_0,#faf8fc_21rem,#fafaf5_43rem)] dark:bg-[linear-gradient(180deg,#292239_0,#1a1b1e_42rem)] print:!bg-none",
        "[&>div.max-w-4xl]:px-4 sm:[&>div.max-w-4xl]:px-7",
        "[&>div.max-w-4xl>nav]:flex [&>div.max-w-4xl>nav]:flex-wrap [&>div.max-w-4xl>nav]:items-center [&>div.max-w-4xl>nav]:gap-x-2 [&>div.max-w-4xl>nav]:pb-2",
        "[&>div.max-w-4xl>h1]:max-w-3xl [&>div.max-w-4xl>h1]:text-[clamp(2rem,5vw,3.5rem)] [&>div.max-w-4xl>h1]:leading-[1.08] [&>div.max-w-4xl>h1]:tracking-[-0.04em]",
        "[&>div.max-w-4xl>h2]:tracking-tight",
        "[&>div.max-w-4xl>ul>li.rounded-lg]:min-w-0 [&>div.max-w-4xl>ul>li.rounded-lg]:rounded-2xl [&>div.max-w-4xl>ul>li.rounded-lg]:border-[#d8cee9] [&>div.max-w-4xl>ul>li.rounded-lg]:bg-white dark:[&>div.max-w-4xl>ul>li.rounded-lg]:border-[#514762] dark:[&>div.max-w-4xl>ul>li.rounded-lg]:bg-[#252037]",
        "[&>div.max-w-4xl>div.space-y-1]:rounded-2xl [&>div.max-w-4xl>div.space-y-1]:border [&>div.max-w-4xl>div.space-y-1]:border-[#d8cee9] [&>div.max-w-4xl>div.space-y-1]:bg-white [&>div.max-w-4xl>div.space-y-1]:p-4 dark:[&>div.max-w-4xl>div.space-y-1]:border-[#514762] dark:[&>div.max-w-4xl>div.space-y-1]:bg-[#252037]",
        "print:[&>div.max-w-4xl>ul>li.rounded-lg]:!bg-white print:[&>div.max-w-4xl>div.space-y-1]:!bg-white",
      ].join(" ")}
    >
      {children}
    </div>
  );
}
