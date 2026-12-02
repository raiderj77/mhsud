import type { Metadata } from "next";
import { AUDITCClient } from "../../audit-c-alcohol-screen/AUDITCClient";

// Free embeddable version of the AUDIT-C screen whose main page is
// /audit-c-alcohol-screen. It renders the exact same client component, so the
// questions, scoring, and privacy behavior are identical: answers and
// scores are processed locally in the visitor's browser and are not
// intentionally sent to MindCheck Tools. Framing is opened for this path
// only in next.config.mjs. The
// AUDIT-C is a WHO instrument held under a noncommercial boundary, so this
// embed is free and stays separate from any paid product.

const EMBED_FAQ_DATA = [
  { question: "What is the AUDIT-C screening test?", answer: "The AUDIT-C is a 3-question abbreviated version of the WHO's AUDIT tool. It screens for hazardous alcohol use by asking about drinking frequency, typical quantity, and frequency of heavy drinking occasions. It is widely used in primary care for rapid screening." },
  { question: "What is a positive AUDIT-C score?", answer: "For men, a score of 4 or above is considered a positive screen for hazardous drinking. For women, the threshold is 3 or above. A positive screen suggests that a more comprehensive assessment, such as the full AUDIT, may be appropriate." },
  { question: "How is the AUDIT-C different from the full AUDIT?", answer: "The AUDIT-C uses only the first 3 questions of the 10-question AUDIT. It focuses purely on consumption patterns and is faster to complete, but does not capture alcohol-related consequences or signs of dependence. A positive AUDIT-C often prompts follow-up with the full AUDIT." },
  { question: "Is the AUDIT-C test accurate?", answer: "The AUDIT-C has good sensitivity for detecting hazardous drinking and has been validated across multiple populations. It is a screening tool, not a diagnostic test, and results should be interpreted in the context of a broader clinical conversation." },
  { question: "Should I take the AUDIT-C or the full AUDIT?", answer: "If you want a quick initial check, the AUDIT-C takes under a minute. If you want a more thorough picture of your relationship with alcohol, including consequences and warning signs of dependence, take the full AUDIT. Many people do both." },
  { question: "Can this tool diagnose an alcohol problem?", answer: "No. The AUDIT-C is a brief screening tool, not a diagnostic instrument. A positive screen means further assessment is recommended, not that you have an alcohol use disorder. Only a healthcare professional can make a diagnosis." },
];

export const metadata: Metadata = {
  title: "AUDIT-C Alcohol Screen (Embed) | MindCheck Tools",
  description:
    "Free embeddable AUDIT-C alcohol screening from MindCheck Tools. Three questions, scored locally in your browser. Screening answers are not intentionally sent to MindCheck Tools.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/audit-c-alcohol-screen" },
};

export default function AuditCEmbedPage() {
  return (
    <div>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6">
        <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">
          <a
            href="https://mindchecktools.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-sage-700 dark:text-sage-400 hover:underline"
          >
            MindCheck Tools
          </a>{" "}
          · Free AUDIT-C alcohol screen ·{" "}
          <a
            href="https://mindchecktools.com/audit-c-alcohol-screen"
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-sage-600 dark:text-sage-400 hover:text-sage-800 dark:hover:text-sage-300"
          >
            Open the full page
          </a>
        </p>
      </div>

      <AUDITCClient faqData={EMBED_FAQ_DATA} />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 pb-10">
        <footer className="border-t border-sand-200 dark:border-neutral-700 pt-6 text-center">
          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed mb-2">
            The AUDIT-C is derived from the AUDIT developed by the World Health Organization. It is not public domain. MindCheck Tools treats it under the same noncommercial boundary as the AUDIT and keeps this screening free and separate from any paid product.
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            This tool is for educational purposes only. Not medical advice, a diagnosis, or a treatment recommendation.
          </p>
        </footer>
      </div>
    </div>
  );
}
