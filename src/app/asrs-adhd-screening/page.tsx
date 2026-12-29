import type { Metadata } from "next";
import Link from "next/link";
import { createMetadata, toolPageJsonLd, faqJsonLd, breadcrumbJsonLd, medicalWebPageJsonLd, SITE_URL } from "@/lib/metadata";
import AnswerBlock from "@/components/AnswerBlock";
import { ASRSClient } from "./ASRSClient";
import { ToolReviewerBio } from "@/components/ToolReviewerBio";

const TOOL_URL = `${SITE_URL}/asrs-adhd-screening`;

export const metadata: Metadata = createMetadata({
  path: "/asrs-adhd-screening",
  title: "ASRS Adult ADHD Screening Test",
  description:
    "Take the free ASRS v1.1 adult ADHD screening test. 6 questions, 2 minutes. WHO-developed screener for adult ADHD. Private, instant results.",
  keywords: [
    "asrs", "asrs v1.1", "adhd test adults", "adult adhd screening",
    "adhd self-report scale", "adhd screening test", "adult adhd test",
    "asrs adhd", "adhd questionnaire", "do i have adhd",
    "adhd test online free", "adult adhd self-assessment", "asrs screener",
    "who adhd screening", "adhd checklist adults",
  ],
  openGraph: {
    title: "ASRS Adult ADHD Screening Test",
    description: "Take the free ASRS v1.1 adult ADHD screening test. 6 questions, 2 minutes. WHO-developed screener for adult ADHD.",
    url: TOOL_URL,
    type: "website",
  },
});

const FAQ_DATA = [
  { question: "What is the ASRS v1.1?", answer: "The ASRS v1.1 (Adult ADHD Self-Report Scale) is a 6-item screening tool developed by the World Health Organization (WHO) in collaboration with leading ADHD researchers. It is designed to help identify adults who may have ADHD by asking about common symptoms related to attention, organization, and hyperactivity-impulsivity. The Part A screener is the validated screening version used in clinical and research settings." },
  { question: "Can I take the ASRS ADHD screening online for free?", answer: "Yes. This tool provides the ASRS v1.1 Part A screener at no cost, with no sign-up. Your responses and score are processed locally in your browser and are not intentionally sent to MindCheck Tools. The ASRS is a screening tool, not a diagnosis." },
  { question: "What does the ASRS screen for?", answer: "The ASRS screens for symptoms of adult Attention-Deficit/Hyperactivity Disorder (ADHD). The six questions cover core ADHD symptoms including difficulty with organization, trouble completing tasks, problems with memory, procrastination, restlessness, and feeling driven. It is not a diagnostic tool, it identifies individuals who may benefit from a comprehensive ADHD evaluation." },
  { question: "Can adults develop ADHD?", answer: "ADHD is a neurodevelopmental condition that begins in childhood, but it is often not identified until adulthood. Research suggests that approximately 2.5\u20134% of adults have ADHD. Many adults are not recognized until later in life because their symptoms were misattributed to other causes, masked by coping strategies, or not severe enough to be identified during childhood. The ASRS helps identify adults who may have been living with unrecognized ADHD." },
  { question: "How is the ASRS scored?", answer: "The ASRS uses a unique scoring method based on research-validated thresholds. For questions 1\u20133, responses of \u201cSometimes,\u201d \u201cOften,\u201d or \u201cVery Often\u201d count as positive. For questions 4\u20136, only \u201cOften\u201d or \u201cVery Often\u201d count as positive. If 4 or more of the 6 responses are positive, the screen is considered positive and further evaluation is recommended." },
  { question: "What is the difference between ADHD and normal distraction?", answer: "Everyone experiences occasional difficulty concentrating, disorganization, or restlessness. What distinguishes ADHD is that these symptoms are persistent (present since childhood), pervasive (affecting multiple areas of life such as work, relationships, and daily functioning), and significantly impairing. The ASRS helps identify when these experiences may exceed normal variation and warrant professional evaluation." },
  { question: "What should I do after a positive ASRS screen?", answer: "A positive screen means that your symptom pattern is consistent with adult ADHD and that a comprehensive evaluation by a qualified professional is recommended. This typically involves a detailed clinical interview, developmental history, and assessment of how symptoms affect your daily life. Your primary care provider can be a good starting point, or you can seek a specialist in adult ADHD. A positive screen does not confirm ADHD, it identifies the need for further evaluation." },
  { question: "Is the ASRS accurate?", answer: "The ASRS v1.1 Part A has been extensively validated in research studies and has demonstrated good sensitivity and specificity for identifying adult ADHD. However, no screening tool is perfect. It can produce false positives (flagging ADHD when another condition is responsible) and false negatives (missing ADHD in some individuals). This is why a positive screen should always be followed by a comprehensive professional evaluation." },
];

export default function ASRSPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
      ...toolPageJsonLd({
              name: "ASRS v1.1 Adult ADHD Screening Test",
              description: "A free online implementation of the ASRS v1.1 (Adult ADHD Self-Report Scale), a WHO-developed 6-item screening tool for adult ADHD.",
              url: TOOL_URL,
              datePublished: "2026-03-03",
              dateModified: "2026-11-26",
            }),
    }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd(FAQ_DATA)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", url: SITE_URL },
              { name: "ASRS ADHD Screening Test", url: TOOL_URL },
            ])
          ),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
      ...medicalWebPageJsonLd({
              name: "ASRS v1.1 Adult ADHD Screening Test",
              description: "A free online implementation of the ASRS v1.1 (Adult ADHD Self-Report Scale), a WHO-developed 6-item screening tool for adult ADHD.",
              url: TOOL_URL,
              lastReviewed: "2026-03-07",
            }),
    }),
        }}
      />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 mt-8">
        <h1 className="font-serif text-3xl font-bold text-neutral-900 dark:text-neutral-50">
          ASRS Adult ADHD Screening Test
        </h1>
      </div>
      <p className="text-sm text-gray-500 mt-6 mb-0 text-center">
        Last updated: November 26, 2026
      </p>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 mt-6">
        <AnswerBlock
          what="The ASRS v1.1 Part A, a six-question adult ADHD screener drawn from the full 18-question symptom checklist. This page offers the six-question screener."
          who="Adults who want to take the standard clinical ADHD screening tool used by healthcare providers."
          bottomLine="The ASRS is widely used in clinical settings, share your results with a healthcare provider for next steps. This tool is for informational purposes only. Not a substitute for professional mental health treatment."
          lastUpdated="2026-11-26"
        />
      </div>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 mt-4">
        <div className="border-l-4 border-sage-200 dark:border-sage-800 pl-4 my-6">
  <div className="flex flex-col gap-1">
    <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
      Published by MindCheck Tools
    </p>
    <div className="flex items-center gap-3 text-xs text-neutral-500 dark:text-neutral-400 mt-1">
      <span>
        Published:{" "}
        <time dateTime="2026-03-03">
          {new Date("2026-03-03T00:00:00").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
        </time>
      </span>
      <span>
        Last reviewed:{" "}
        <time dateTime="2026-11-26">
          {new Date("2026-11-26T00:00:00").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
        </time>
      </span>
    </div>
  </div>
</div>
      </div>
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <ToolReviewerBio lastReviewed="August 2, 2026" />
      </div>
      <ASRSClient faqData={FAQ_DATA} />

      {/* Related Tools */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <h2 className="font-serif text-xl font-semibold text-neutral-800 dark:text-neutral-100 mb-4">Related Screening Tools &amp; Guides</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link href="/asrs-score-interpretation" className="card p-4 hover:border-sage-300 dark:hover:border-sage-700 transition-colors">
            <p className="text-sm font-semibold text-sage-600 dark:text-sage-400 mb-1">ASRS Score Guide</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Understand what your ASRS ADHD score means</p>
          </Link>
          <Link href="/clinical-evidence#asrs" className="card p-4 hover:border-sage-300 dark:hover:border-sage-700 transition-colors">
            <p className="text-sm font-semibold text-sage-600 dark:text-sage-400 mb-1">ASRS Clinical Evidence</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Review the source study, validation, scoring, and limitations</p>
          </Link>
          <Link href="/how-to-talk-to-your-doctor-about-mental-health" className="card p-4 hover:border-sage-300 dark:hover:border-sage-700 transition-colors">
            <p className="text-sm font-semibold text-sage-600 dark:text-sage-400 mb-1">Talk to Your Doctor</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Prepare questions and share a screening result clearly</p>
          </Link>
        </div>
      </div>
    </>
  );
}
