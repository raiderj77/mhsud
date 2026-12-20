"use client";

import { useId, useState } from "react";
import Link from "next/link";

/** Empty initial query preserves the full server-rendered list without JavaScript. */
export function DirectoryBrowse({ label, items }: {
  label: string;
  items: { href: string; label: string }[];
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const shown = items.filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="mt-4 rounded-[1.5rem] border border-[#d8cee9] bg-[#fbf8ff] p-4 dark:border-[#514762] dark:bg-[#252037] sm:p-6 print:border-slate-300 print:!bg-white">
    <label htmlFor={id} className="block font-semibold text-slate-800 dark:text-neutral-100 dark:print:!text-slate-800">{label}</label>
    <input id={id} type="search" value={query} onChange={(event) => setQuery(event.target.value)}
      className="mt-2 min-h-[48px] w-full rounded-xl border border-[#9d8bb6] bg-white p-3 text-[#262036] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#674585] dark:border-[#ac99c4] dark:bg-[#302541] dark:text-[#fff9ff] dark:focus-visible:outline-[#dac7f4]" />
    <p role="status" className="mt-2 text-sm text-slate-600 dark:text-neutral-400 dark:print:!text-slate-600">{shown.length} of {items.length} shown</p>
    <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
      {shown.map((item) => <li key={item.href}><Link href={item.href}
        className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-[#d8cee9] bg-white px-3 py-2 font-semibold text-[#493065] hover:border-[#9d8bb6] hover:bg-[#f0eaf8] dark:border-[#655672] dark:bg-[#302541] dark:text-[#efe2ff] dark:hover:bg-[#443754] dark:print:!text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#674585] dark:focus-visible:outline-[#dac7f4]"><span>{item.label}</span><span aria-hidden="true" className="shrink-0">&rarr;</span></Link></li>)}
    </ul>
    {shown.length === 0 && <p className="mt-3 text-slate-800 dark:text-neutral-100 dark:print:!text-slate-800">No matches. Clear the filter to show the full list.</p>}
  </div>;
}
