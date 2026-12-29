import type { Metadata } from "next";
import Link from "next/link";
import { createMetadata, toolPageJsonLd, faqJsonLd, breadcrumbJsonLd, medicalWebPageJsonLd, SITE_URL } from "@/lib/metadata";
import AnswerBlock from "@/components/AnswerBlock";
import { AuthorByline } from "@/components/AuthorByline";
import { AUDITClient } from "./AUDITClient";

const TOOL_URL = `${SITE_URL}/audit-alcohol-test`;

export const metadata: Metadata = createMetadata({
  path: "/audit-alcohol-test",
  title: "AUDIT Alcohol Use Screening Test",
  description:
    "Take the free AUDIT alcohol screening test, the WHO's 10-question tool used by clinicians worldwide. Private, honest, no sign-up. Results in 3 minutes.",
  keywords: [
    "audit alcohol test", "alcohol screening test", "alcohol assessment",
    "alcohol use disorders identification test", "alcohol screening questionnaire",
    "who alcohol test", "audit score", "alcohol use screen",
    "drinking self-assessment", "am i drinking too much",
    "audit questionnaire online", "free alcohol test", "who audit",
  ],
  openGraph: {
    title: "AUDIT Alcohol Use Screening Test",
    description: "Take the free AUDIT alcohol screening test, the WHO's 10-question tool used by clinicians worldwide. Private, no sign-up. Results in 3 minutes.",
    url: TOOL_URL,
    type: "website",
  },
});

const FAQ_DATA = [
  { question: "What is the AUDIT alcohol test?", answer: "The AUDIT (Alcohol Use Disorders Identification Test) is a 10-question screening tool developed by the World Health Organization to identify hazardous and harmful alcohol use. It is widely used in primary care, emergency settings, and counseling to initiate conversations about alcohol use." },
  { question: "Can I take the AUDIT alcohol test online for free?", answer: "Yes. This tool provides the full 10-question AUDIT at no cost, with no sign-up. Your responses and score are processed locally in your browser and are not intentionally sent to MindCheck Tools. The AUDIT is a screening tool, not a diagnosis." },
  { question: "How is the AUDIT scored?", answer: "AUDIT scores range from 0–40. A score of 8 or above suggests hazardous alcohol use and warrants a brief intervention. Scores of 16 and above indicate harmful use, and scores of 20 or above may suggest alcohol dependence requiring further assessment." },
  { question: "What is the difference between the AUDIT and AUDIT-C?", answer: "The AUDIT is the full 10-question assessment covering frequency, quantity, and consequences of drinking. The AUDIT-C is a shorter 3-question version using only the first three questions, it is faster but focuses solely on consumption rather than consequences or dependence." },
  { question: "Is the AUDIT test confidential?", answer: "Questionnaire answers and scores are processed locally and are not intentionally sent to MindCheck Tools. Ordinary page requests can still create hosting records, and copied, printed, synced, or shared-device content is outside this boundary." },
  { question: "What should I do if I score high on the AUDIT?", answer: "A high AUDIT score is a signal worth taking seriously. Consider speaking with your primary care doctor or a licensed substance use counselor. Many people find that even a brief conversation with a professional leads to meaningful changes. You can also explore SAMHSA's National Helpline at 1-800-662-4357 for free, confidential support." },
  { question: "Can this tool diagnose an alcohol use disorder?", answer: "No. The AUDIT is a screening instrument, not a diagnostic tool. Only a qualified healthcare professional can diagnose an alcohol use disorder through a comprehensive evaluation." },
  { question: "What if I'm concerned about withdrawal?", answer: "If you drink heavily and are considering reducing or stopping, please talk to a healthcare professional first. Alcohol withdrawal can be medically dangerous and sometimes requires supervised care. Do not attempt to stop suddenly without medical guidance if you have been drinking heavily." },
  { question: "Who created the AUDIT?", answer: "The AUDIT was developed through a World Health Organization collaborative project. Its evidence and reuse conditions are separate questions: consult the WHO manual and current permissions policy for the exact intended use rather than assuming that public availability grants commercial reuse rights." },
];

export default function AUDITPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(toolPageJsonLd({ name: "AUDIT Alcohol Screening Test", description: "A free online implementation of the AUDIT (Alcohol Use Disorders Identification Test), the World Health Organization's gold-standard 10-question alcohol screening tool.", url: TOOL_URL, datePublished: "2026-02-17", dateModified: "2026-11-26" })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQ_DATA)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd([{ name: "Home", url: SITE_URL }, { name: "AUDIT Alcohol Test", url: TOOL_URL }])) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(medicalWebPageJsonLd({ name: "AUDIT Alcohol Screening Test", description: "A free online implementation of the AUDIT (Alcohol Use Disorders Identification Test), the World Health Organization's gold-standard 10-question alcohol screening tool.", url: TOOL_URL, lastReviewed: "2026-03-07" })) }} />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 mt-6">
        <AuthorByline publishedDate="2026-02-17" modifiedDate="2026-11-26" />
        <p className="text-sm text-neutral-600 dark:text-neutral-300">September 5 correction: reuse wording only; no new clinical review or scoring change.</p>
      </div>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 mt-6">
        <AnswerBlock
          what="The AUDIT is a 10-question WHO-validated alcohol use screening tool used in clinical and primary care settings."
          who="Anyone wanting to understand their relationship with alcohol using a clinically recognized instrument."
          bottomLine="AUDIT scores help identify drinking patterns on a standardized scale. This tool is for informational purposes only. Not a diagnosis or a substitute for professional care."
          lastUpdated="2026-11-26"
        />
      </div>
<AUDITClient faqData={FAQ_DATA} />

      {/* Related Tools */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <h2 className="font-serif text-xl font-semibold text-neutral-800 dark:text-neutral-100 mb-4">Related Screening Tools &amp; Guides</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link href="/audit-score-interpretation" className="card p-4 hover:border-sage-300 dark:hover:border-sage-700 transition-colors">
            <p className="text-sm font-semibold text-sage-600 dark:text-sage-400 mb-1">AUDIT Score Guide</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Understand what your AUDIT score means</p>
          </Link>
          <Link href="/audit-c-alcohol-screen" className="card p-4 hover:border-sage-300 dark:hover:border-sage-700 transition-colors">
            <p className="text-sm font-semibold text-sage-600 dark:text-sage-400 mb-1">AUDIT-C Quick Screen</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Brief 3-question alcohol screening</p>
          </Link>
          <Link href="/clinical-evidence#audit" className="card p-4 hover:border-sage-300 dark:hover:border-sage-700 transition-colors">
            <p className="text-sm font-semibold text-sage-600 dark:text-sage-400 mb-1">AUDIT Clinical Evidence</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Review the source study, validation, scoring, and licensing notes</p>
          </Link>
          <Link href="/audit-vs-audit-c" className="card p-4 hover:border-sage-300 dark:hover:border-sage-700 transition-colors">
            <p className="text-sm font-semibold text-sage-600 dark:text-sage-400 mb-1">AUDIT vs. AUDIT-C</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Full 10-question vs. rapid 3-question screen</p>
          </Link>
        </div>
      </div>
    </>
  );
}
