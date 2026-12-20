import Link from "next/link";
import type { Metadata } from "next";
import { createMetadata, breadcrumbJsonLd, faqJsonLd, SITE_URL } from "@/lib/metadata";
import { ToolGrid } from "@/components/ToolGrid";
import type { ToolCategory, Tool } from "@/components/ToolGrid";
import { SITE_AUTHOR } from "@/config/author";
import NewsletterSignup from "@/components/NewsletterSignup";

export const metadata: Metadata = createMetadata({
  path: "/",
  title: "MindCheck Tools | Free, Private Mental Health Self-Checks",
  description:
    "MindCheck Tools at mindchecktools.com provides free, private, no-signup mental health and substance use screening tools — including PHQ-9, GAD-7, AUDIT and AUDIT-C — with answers scored locally in your browser, plus a California therapist directory and a U.S. treatment facility directory. Screening is not a diagnosis.",
});

const TOOL_CATEGORIES: ToolCategory[] = [
  "Depression & Mood",
  "Anxiety & Stress",
  "PTSD & Trauma",
  "Substance Use & Addiction",
  "Other Conditions",
  "Stress, Burnout & Well-Being",
  "Recovery Tools",
];

const TOOLS: Tool[] = [
  {
    href: "/phq-9-depression-test",
    title: "PHQ-9 Depression Self-Check",
    description: "9-question validated depression screener used worldwide by clinicians and researchers.",
    badge: "Validated",
    source: "Source: PHQ Screeners (Pfizer). Free for clinical and research use; no permission required.",
    time: "~2 min",
    questions: 9,
    color: "sage",
    status: "live",
    category: "Depression & Mood",
  },
  {
    href: "/ces-d-depression-scale",
    title: "CES-D Depression Scale",
    description: "20-item NIMH depression screener covering mood, guilt, hopelessness, appetite, and sleep. Includes 4 reverse-scored positive items. Cutoff of 16+.",
    badge: "Validated",
    source: "Source: NIMH; the SAMHSA/NCBI version used here is marked public domain.",
    time: "~5 min",
    questions: 20,
    color: "sage",
    status: "live",
    category: "Depression & Mood",
  },
  {
    href: "/gad-7-anxiety-test",
    title: "GAD-7 Anxiety Self-Check",
    description: "7-question validated anxiety screener for generalized anxiety symptoms.",
    badge: "Validated",
    source: "Source: PHQ Screeners (Pfizer). Free for clinical and research use.",
    time: "~2 min",
    questions: 7,
    color: "sage",
    status: "live",
    category: "Anxiety & Stress",
  },
  {
    href: "/dass-21-depression-anxiety-stress",
    title: "DASS-21 Information",
    description: "Why this site does not administer or score the DASS-21 publicly, with citations and non-equivalent screening alternatives.",
    badge: "Information",
    time: "~3 min read",
    questions: null,
    color: "sage",
    status: "live",
    category: "Anxiety & Stress",
  },
  {
    href: "/spin-social-anxiety-test",
    title: "SPIN Social Anxiety Information",
    description: "Evidence, licensing limits, and non-equivalent permitted options without reproducing, administering, or scoring the SPIN.",
    badge: "Information",
    time: "~3 min read",
    questions: null,
    color: "sage",
    status: "live",
    category: "Anxiety & Stress",
  },
  {
    href: "/k6-distress-scale",
    title: "K6 Psychological Distress Scale",
    description: "6-item measure of nonspecific psychological distress used in national health surveys. Past 30 days. Score of 13+ = serious psychological distress.",
    badge: "Validated",
    source: "Source: National Comorbidity Survey (Harvard Medical School). Free without formal permission, with citation.",
    time: "~2 min",
    questions: 6,
    color: "sage",
    status: "live",
    category: "Anxiety & Stress",
  },
  {
    href: "/holmes-rahe-stress-inventory",
    title: "Holmes-Rahe Inventory Information",
    description: "Evidence and reuse limits for the Holmes-Rahe inventory without displaying events, weights, scores, or health-risk tiers.",
    badge: "Information",
    time: "~3 min read",
    questions: null,
    color: "sage",
    status: "live",
    category: "Anxiety & Stress",
  },
  {
    href: "/pcl-5-ptsd-screening",
    title: "PCL-5 PTSD Screening",
    description: "20-item validated PTSD screening measure developed by the National Center for PTSD.",
    badge: "Validated",
    source: "Source: VA National Center for PTSD. Public domain.",
    time: "~5 min",
    questions: 20,
    color: "sage",
    status: "live",
    category: "PTSD & Trauma",
  },
  {
    href: "/pc-ptsd-5-screening",
    title: "PC-PTSD-5 PTSD Screen",
    description: "5-item yes/no PTSD screen developed by the VA National Center for PTSD. Quick first-step screen with trauma exposure gate question. Cutoff of 3+ is positive.",
    badge: "Validated",
    source: "Source: VA National Center for PTSD. Public domain.",
    time: "~1 min",
    questions: 5,
    color: "sage",
    status: "live",
    category: "PTSD & Trauma",
  },
  {
    href: "/ace-questionnaire",
    title: "ACE Questionnaire Information",
    description: "Trauma-informed evidence and provenance limits without collecting childhood-experience answers or calculating an ACE score.",
    badge: "Information",
    time: "~3 min read",
    questions: null,
    color: "sage",
    status: "live",
    category: "PTSD & Trauma",
  },
  {
    href: "/audit-alcohol-test",
    title: "AUDIT Alcohol Use Screen",
    description: "10-item WHO alcohol screening tool to reflect on your relationship with alcohol.",
    badge: "WHO",
    source: "Source: World Health Organization. Free for noncommercial screening use.",
    time: "~3 min",
    questions: 10,
    color: "sage",
    status: "live",
    category: "Substance Use & Addiction",
  },
  {
    href: "/audit-c-alcohol-screen",
    title: "AUDIT-C Quick Screen",
    description: "3-question brief alcohol screen used in primary care settings worldwide.",
    badge: "Quick",
    source: "Source: WHO AUDIT consumption items, treated under the WHO noncommercial boundary.",
    time: "~1 min",
    questions: 3,
    color: "sage",
    status: "live",
    category: "Substance Use & Addiction",
  },
  {
    href: "/cudit-r-cannabis-screening",
    title: "CUDIT-R Cannabis Screen",
    description: "8-item validated cannabis use screen for the past six months, with the published 8 and 12 cut points.",
    badge: "Validated",
    source: "Source: PhenX Toolkit protocol. Freely available; permission not required.",
    time: "~2 min",
    questions: 8,
    color: "sage",
    status: "live",
    category: "Substance Use & Addiction",
  },
  {
    href: "/alcohol-use-disorder-criteria",
    title: "AUD Criteria Self-Check",
    description: "Count how many of the 11 alcohol use disorder criteria match your past 12 months. Educational, not a diagnosis.",
    badge: "Original",
    time: "~2 min",
    questions: 11,
    color: "sage",
    status: "live",
    category: "Substance Use & Addiction",
  },
  {
    href: "/nicotine-dependence-test",
    title: "FTND Nicotine Dependence Test",
    description: "6-item Fagerström test of physical nicotine dependence for people who smoke cigarettes.",
    badge: "Validated",
    source: "Source: Heatherton et al. (1991), via NIH/NLM. May be reproduced without permission.",
    time: "~1 min",
    questions: 6,
    color: "sage",
    status: "live",
    category: "Substance Use & Addiction",
  },
  {
    href: "/cage-aid-substance-abuse-screening",
    title: "CAGE-AID Screening Information",
    description: "Evidence and reproduction-rights context without displaying questions, collecting substance-use answers, or returning a score.",
    badge: "Information",
    time: "~3 min read",
    questions: null,
    color: "sage",
    status: "live",
    category: "Substance Use & Addiction",
  },
  {
    href: "/crafft-substance-screening",
    title: "CRAFFT Youth Screening Information",
    description: "Youth-appropriate evidence and reproduction-approval requirements without administering or scoring the CRAFFT.",
    badge: "Information",
    time: "~3 min read",
    questions: null,
    color: "sage",
    status: "live",
    category: "Substance Use & Addiction",
  },
  {
    href: "/who-assist-substance-screening",
    title: "WHO ASSIST Information",
    description: "Evidence and WHO public-use limits without reproducing the questionnaire, collecting answers, or returning intervention guidance.",
    badge: "Information",
    time: "~3 min read",
    questions: null,
    color: "sage",
    status: "live",
    category: "Substance Use & Addiction",
  },
  {
    href: "/bac-calculator",
    title: "BAC Calculator",
    description: "Explore an approximate blood alcohol estimate. This is not a breath or blood test and cannot establish whether it is safe or legal to drive.",
    badge: "Original",
    time: "~1 min",
    questions: 4,
    color: "sage",
    status: "live",
    category: "Substance Use & Addiction",
  },
  {
    href: "/standard-drinks-calculator",
    title: "Standard Drinks Calculator",
    description: "Calculate how many standard drinks are in any beverage. 16 presets with visual comparison bars show that many common drinks are more than one standard drink.",
    badge: "Original",
    time: "~1 min",
    questions: 2,
    color: "sage",
    status: "live",
    category: "Substance Use & Addiction",
  },
  {
    href: "/asrs-adhd-screening",
    title: "ASRS ADHD Screening",
    description: "6-item WHO-developed screening tool for adult ADHD using research-validated thresholds.",
    badge: "WHO",
    source: "Source: NYU and Harvard ASRS v1.1 six-question screener, used with attribution.",
    time: "~2 min",
    questions: 6,
    color: "sage",
    status: "live",
    category: "Other Conditions",
  },

  {
    href: "/scoff-eating-disorder-screening",
    title: "SCOFF Screening Information",
    description: "Eating-disorder screening evidence and permissions context without displaying questions, collecting answers, or scoring.",
    badge: "Information",
    time: "~3 min read",
    questions: null,
    color: "sage",
    status: "live",
    category: "Other Conditions",
  },
  {
    href: "/msi-bpd-screening",
    title: "MSI-BPD Screening Information",
    description: "Evidence, limitations, and unresolved reuse terms without administering the MSI-BPD or assigning likelihood ranges.",
    badge: "Information",
    time: "~3 min read",
    questions: null,
    color: "sage",
    status: "live",
    category: "Other Conditions",
  },
  {
    href: "/aq-10-autism-screening",
    title: "Adult AQ-10 Information",
    description: "Evidence and commercial/electronic-use limits without reproducing questions, scoring traits, or returning an autism result.",
    badge: "Information",
    time: "~3 min read",
    questions: null,
    color: "sage",
    status: "live",
    category: "Other Conditions",
  },
  {
    href: "/athens-insomnia-scale",
    title: "Athens Insomnia Scale Information",
    description: "Validation and permissions context without displaying scale items, calculating a score, or assigning insomnia severity.",
    badge: "Information",
    time: "~3 min read",
    questions: null,
    color: "sage",
    status: "live",
    category: "Other Conditions",
  },
  {
    href: "/ucla-loneliness-scale",
    title: "UCLA Loneliness Scale Information",
    description: "Evidence and noncommercial-use limits without reproducing the scale, collecting answers, or labeling a loneliness level.",
    badge: "Information",
    time: "~3 min read",
    questions: null,
    color: "sage",
    status: "live",
    category: "Other Conditions",
  },
  {
    href: "/rosenberg-self-esteem-scale",
    title: "Rosenberg Self-Esteem Scale",
    description: "10-item research measure of global self-esteem (Rosenberg, 1965). Four-point scale with five reverse-scored items; it is not a diagnostic instrument.",
    badge: "Research Measure",
    source: "Source: Rosenberg (1965), University of Maryland archive. Public domain.",
    time: "~2 min",
    questions: 10,
    color: "sage",
    status: "live",
    category: "Other Conditions",
  },
  {
    href: "/who-5-wellbeing-index",
    title: "WHO-5 Well-Being Index",
    description: "5-item positive wellbeing measure from the WHO. Percentage score 0-100. Below 50% suggests further evaluation; below 28% suggests depression screening.",
    badge: "WHO",
    source: "Source: World Health Organization. Published under a noncommercial licence.",
    time: "~2 min",
    questions: 5,
    color: "sage",
    status: "live",
    category: "Stress, Burnout & Well-Being",
  },
  {
    href: "/work-stress-check",
    title: "Work Stress & Burnout",
    description: "12 original questions about work demands, control, support, and recovery.",
    badge: "Original",
    time: "~3 min",
    questions: 12,
    color: "sage",
    status: "live",
    category: "Stress, Burnout & Well-Being",
  },
  {
    href: "/burnout-assessment-tool",
    title: "Burnout Reflection",
    description: "15 original questions for educational reflection on exhaustion, detachment, and sense of effectiveness. Score bands are not clinical cutoffs.",
    badge: "Original",
    time: "~3 min",
    questions: 15,
    color: "sage",
    status: "live",
    category: "Stress, Burnout & Well-Being",
  },
  {
    href: "/mental-load-calculator",
    title: "Mental Load Calculator",
    description: "See how planning, remembering, and organizing is distributed at home.",
    badge: "Original",
    time: "~3 min",
    questions: 24,
    color: "sage",
    status: "live",
    category: "Stress, Burnout & Well-Being",
  },
  {
    href: "/sleep-and-mood-check",
    title: "Sleep & Mood Reflection",
    description: "Explore how your sleep quality, habits, and mood affect each other.",
    badge: "Original",
    time: "~2 min",
    questions: 10,
    color: "sage",
    status: "live",
    category: "Stress, Burnout & Well-Being",
  },
  {
    href: "/attachment-style-quiz",
    title: "ECR-R Attachment Information",
    description: "Dimensional attachment research and commercial-use limits without administering the ECR-R or assigning categorical styles.",
    badge: "Information",
    time: "~3 min read",
    questions: null,
    color: "sage",
    status: "live",
    category: "Stress, Burnout & Well-Being",
  },
  {
    href: "/big-five-personality-test",
    title: "Big Five Personality Test (IPIP-NEO-50)",
    description: "50-item published research measure of personality traits (Openness, Conscientiousness, Extraversion, Agreeableness, and Neuroticism) based on the IPIP-NEO framework. It is a research measure, not a condition screener.",
    badge: "Research Measure",
    source: "Source: International Personality Item Pool (IPIP). Online administration is permitted by the IPIP permission page.",
    time: "~8 min",
    questions: 50,
    color: "sage",
    status: "live",
    category: "Stress, Burnout & Well-Being",
  },
  {
    href: "/brief-resilience-scale",
    title: "Brief Resilience Scale Information",
    description: "Validation evidence and unresolved reuse terms without reproducing items, reverse keys, scores, or resilience tiers.",
    badge: "Information",
    time: "~3 min read",
    questions: null,
    color: "sage",
    status: "live",
    category: "Stress, Burnout & Well-Being",
  },
  {
    href: "/sobriety-calculator",
    title: "Sobriety Calculator",
    description: "Track days sober, hit milestones, and estimate money saved. Your date saves locally and persists between visits.",
    badge: "Original",
    time: "~1 min",
    questions: 1,
    color: "sage",
    status: "live",
    category: "Recovery Tools",
  },
  {
    href: "/money-saved-recovery-calculator",
    title: "Money Saved in Recovery",
    description: "Calculate how much you've saved by not drinking or using. Preset averages by substance with projections and comparisons.",
    badge: "Original",
    time: "~2 min",
    questions: 3,
    color: "sage",
    status: "live",
    category: "Recovery Tools",
  },
  {
    href: "/health-recovery-timeline",
    title: "Health Recovery Timeline",
    description: "See what happens to your body after you quit. Interactive timeline based on medical research for alcohol, nicotine, and opioids.",
    badge: "Original",
    time: "~1 min",
    questions: 2,
    color: "sage",
    status: "live",
    category: "Recovery Tools",
  },
  {
    href: "/halt-check-in",
    title: "HALT Check-In",
    description: "Educational HALT reflection for Hungry, Angry, Lonely, and Tired needs. Ratings stay separate and do not estimate relapse risk.",
    badge: "Original",
    time: "~1 min",
    questions: 4,
    color: "sage",
    status: "live",
    category: "Recovery Tools",
  },
  {
    href: "/withdrawal-timeline",
    title: "Withdrawal Timeline",
    description: "See what to expect during withdrawal from alcohol, opioids, benzos, stimulants, meth, cannabis, or nicotine. Phase-by-phase symptoms with severity ratings.",
    badge: "Original",
    time: "~2 min",
    questions: 1,
    color: "sage",
    status: "live",
    category: "Recovery Tools",
  },
  {
    href: "/treatment-cost-estimator",
    title: "Treatment Cost Estimator",
    description: "See estimated costs for addiction treatment: outpatient, IOP, residential rehab, detox, MAT, and sober living. Insurance and financial aid info included.",
    badge: "Original",
    time: "~2 min",
    questions: 1,
    color: "sage",
    status: "live",
    category: "Recovery Tools",
  },
  {
    href: "/relapse-prevention-plan",
    title: "Relapse Prevention Plan Builder",
    description: "Build a personalized relapse prevention plan. Identify triggers, warning signs, coping strategies, emergency contacts, safe activities, and a craving action plan.",
    badge: "Original",
    time: "~10 min",
    questions: 7,
    color: "sage",
    status: "live",
    category: "Recovery Tools",
  },
  {
    href: "/urge-surfing-timer",
    title: "Urge Surfing Timer",
    description: "Ride out cravings with a guided mindfulness timer. Wave animation, box breathing, and rotating prompts based on Alan Marlatt's urge surfing technique.",
    badge: "Original",
    time: "~15 min",
    questions: 1,
    color: "sage",
    status: "live",
    category: "Recovery Tools",
  },
  {
    href: "/readiness-to-change",
    title: "Readiness to Change Assessment",
    description: "Identify your Stage of Change based on Prochaska & DiClemente's model. 15 statements with stage-specific next steps and resources.",
    badge: "Original",
    time: "~5 min",
    questions: 15,
    color: "sage",
    status: "live",
    category: "Recovery Tools",
  },
  {
    href: "/trigger-identification-worksheet",
    title: "Addiction Trigger Identification Worksheet",
    description: "Organize substance-use cues across six practical categories and review general response-planning ideas. Educational worksheet, not a relapse-risk assessment.",
    badge: "Original",
    time: "~8 min",
    questions: 6,
    color: "sage",
    status: "live",
    category: "Recovery Tools",
  },
  {
    href: "/coping-skills-randomizer",
    title: "Coping Skills Randomizer",
    description: "Get a random healthy coping skill when you are struggling. 51 evidence-based skills across 6 categories with instructions. Filter by category, save favorites.",
    badge: "Original",
    time: "~1 min",
    questions: 1,
    color: "sage",
    status: "live",
    category: "Recovery Tools",
  },
  {
    href: "/daily-recovery-check-in",
    title: "Daily Recovery Check-In",
    description: "Quick daily wellness check: mood, cravings, sleep, stress, connection, physical health. Track trends over 7 and 30 days with a streak counter. Saves locally.",
    badge: "Original",
    time: "~2 min",
    questions: 8,
    color: "sage",
    status: "live",
    category: "Recovery Tools",
  },
  {
    href: "/family-impact-assessment",
    title: "Family Impact Assessment",
    description: "For families concerned about a loved one's substance use. 18 questions across 7 domains: behavior changes, finances, relationships, children, emotional toll, safety, and enabling behaviors.",
    badge: "Original",
    time: "~5 min",
    questions: 18,
    color: "sage",
    status: "live",
    category: "Recovery Tools",
  },
];

const FEATURES = [
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
      </svg>
    ),
    title: "Local Browser Processing",
    text: "Screening answers and scores are processed locally and are not intentionally sent to MindCheck Tools. No account or login is required. Ordinary website requests can still create hosting records that include the page requested.",
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
      </svg>
    ),
    title: "Sources and Limits Explained",
    text: "Core pages implement published screening instruments such as the PHQ-9, GAD-7, and AUDIT, with sources and limitations shown.",
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
      </svg>
    ),
    title: "Education, Not Diagnosis",
    text: "Every result includes clear context about what the score means and, importantly, what it cannot tell you. We always encourage professional follow-up.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([{ name: "Home", url: SITE_URL }])
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "@id": `${SITE_URL}/#application`,
            name: "MindCheck Tools",
            alternateName: "MindCheck",
            url: SITE_URL,
            applicationCategory: "HealthApplication",
            operatingSystem: "Any",
            isAccessibleForFree: true,
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
            dateModified: "2026-08-09",
            description:
              "Free, private published screening instruments and original educational self-checks. Screening answers are processed in the browser and are not sent to MindCheck Tools.",
            provider: {
              "@id": `${SITE_URL}/#organization`,
            },
          }),
        }}
      />

      {/* A quiet, task-first homepage. The artwork is decorative, not an interface. */}
      <section className="mx-auto max-w-7xl px-4 pb-8 pt-4 sm:px-6 sm:pt-7 lg:px-10" aria-label="Start with MindCheck Tools">
        <div className="overflow-hidden rounded-[1.75rem] border border-[#d9d0ec] bg-[#f0eaf8] text-[#211d32] dark:border-[#514762] dark:bg-[#262136] dark:text-[#fff9ff] lg:grid lg:grid-cols-[1.12fr_0.88fr]">
          <div className="min-w-0 px-5 pb-5 pt-7 sm:px-9 sm:py-10 lg:px-12 lg:py-14">
            <p className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.13em] text-[#51436d] dark:text-[#e2d4ff]">
              <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[#7756a7] dark:bg-[#c7aeff]" />
              Mental health and recovery
            </p>
            <h1 className="max-w-xl text-[2.45rem] font-bold leading-[1.02] tracking-[-0.055em] sm:text-6xl xl:text-7xl">
              A place to<br className="hidden sm:block" /> check in
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-[#423950] dark:text-[#ded2ee] sm:text-lg">
              Free mental health and substance use self-checks, recovery tools, and places to find support. No account needed.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5 sm:gap-3">
              <Link href="/screening-tools#choose-a-tool" className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#362450] px-4 py-2 text-sm font-bold text-white hover:bg-[#493167] dark:bg-[#e5d6fc] dark:text-[#281e3c] dark:hover:bg-white sm:px-6">
                Find a self-check <span aria-hidden="true">&rarr;</span>
              </Link>
              <Link href="/therapists" className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#9d8bb6] bg-white/60 px-4 py-2 text-sm font-bold text-[#362450] hover:bg-white dark:border-[#ac99c4] dark:bg-transparent dark:text-[#f1e7ff] dark:hover:bg-[#392f4d] sm:px-6">
                Find a California therapist
              </Link>
              <Link href="/facilities" className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#9d8bb6] bg-white/60 px-4 py-2 text-sm font-bold text-[#362450] hover:bg-white dark:border-[#ac99c4] dark:bg-transparent dark:text-[#f1e7ff] dark:hover:bg-[#392f4d] sm:px-6">
                Find U.S. substance use treatment
              </Link>
            </div>
            <p className="mt-4 text-sm font-medium text-[#51436d] dark:text-[#e2d4ff]">Screening is not a diagnosis.</p>
          </div>
          <div className="relative min-h-[7rem] overflow-hidden bg-[#ded0f6] dark:bg-[#594775] sm:min-h-[10rem] lg:min-h-0" aria-hidden="true">
            <svg viewBox="0 0 480 420" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" focusable="false" fill="none">
              <path fill="#DED0F6" d="M0 0h480v420H0z" />
              <circle cx="353" cy="117" r="48" fill="#FFE3B6" />
              <path d="M0 420V289l81-78 70 48 89-103 105 110 63-53 72 44v163Z" fill="#C1AFE0" />
              <path d="M0 420V323c76-47 148-40 204-4 74 47 162 57 276-13v114Z" fill="#F5E6D9" />
              <path d="M0 420v-54c102-73 161-16 237-4 78 12 149-13 243-59v117Z" fill="#9177B3" />
              <path d="M-6 389c104-67 155-23 231-12 89 13 171-18 263-64M-6 406c104-67 155-23 231-12 89 13 171-18 263-64" stroke="#EEE3FC" strokeWidth="1.4" />
              <path d="M41 189c53-67 132-92 203-77M49 173c52-64 123-87 186-79" stroke="#574475" strokeOpacity=".5" strokeWidth="1.2" />
            </svg>
          </div>
        </div>

        <aside className="mt-5 grid gap-2 border-y border-[#d8cee9] px-1 py-4 text-sm leading-relaxed text-[#433952] dark:border-[#514762] dark:text-[#ded2ee] lg:grid-cols-[1fr_0.7fr] lg:gap-6">
          <p>Screening answers and scores are processed in your browser and are not intentionally sent to MindCheck Tools. Each tool explains any optional saving on your device.</p>
          <p>Screening content is reviewed within the stated credential scope by{" "}
            <Link href="/about/jason-ramirez" className="font-semibold underline underline-offset-2">{SITE_AUTHOR.name}, {SITE_AUTHOR.credential}</Link>.
          </p>
        </aside>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-10" aria-labelledby="home-start-heading">
        <div id="visitor-needs" className="mt-6 scroll-mt-24" aria-labelledby="home-start-heading">
          <h2 id="home-start-heading" className="mb-3 text-xl font-bold tracking-tight text-[#211d32] dark:text-[#fff9ff] sm:text-2xl">Where would you like to start?</h2>
          <div className="grid gap-3 lg:grid-cols-3">
            <article className="min-w-0 rounded-2xl border border-[#d8cee9] bg-[#fbf8ff] p-4 dark:border-[#514762] dark:bg-[#252037] sm:p-5">
              <p aria-hidden="true" className="mb-1 text-xs font-bold tracking-wider text-[#614c81] dark:text-[#e2d4ff]">01 / CHECK IN</p>
              <h3 className="text-lg font-bold text-[#211d32] dark:text-[#fff9ff]">Explore self-checks</h3>
              <p className="mt-1 text-sm leading-relaxed text-[#4c425d] dark:text-[#ded2ee]">Browse tools for mood, anxiety, alcohol use, and more.</p>
              <Link href="/screening-tools#choose-a-tool" className="mt-1 inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[#493065] underline underline-offset-4 dark:text-[#efe2ff]">Browse self-checks <span aria-hidden="true">&rarr;</span></Link>
            </article>
            <article className="min-w-0 rounded-2xl border border-[#c4d9d0] bg-[#f1faf5] p-4 dark:border-[#466257] dark:bg-[#1d302b] sm:p-5">
              <p aria-hidden="true" className="mb-1 text-xs font-bold tracking-wider text-[#315e51] dark:text-[#c3e3d8]">02 / RECOVERY</p>
              <h3 className="text-lg font-bold text-[#211d32] dark:text-[#fff9ff]">Tools for recovery</h3>
              <p className="mt-1 text-sm leading-relaxed text-[#34544d] dark:text-[#c3e3d8]">Find calculators, planning worksheets, and coping exercises.</p>
              <Link href="/screening-tools#recovery-tools" className="mt-1 inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[#234d41] underline underline-offset-4 dark:text-[#d7f1e6]">Browse recovery tools <span aria-hidden="true">&rarr;</span></Link>
            </article>
            <article className="min-w-0 rounded-2xl border border-[#e0d2b9] bg-[#fff9ed] p-4 dark:border-[#715f49] dark:bg-[#342a22] sm:p-5">
              <p aria-hidden="true" className="mb-1 text-xs font-bold tracking-wider text-[#6b4b2a] dark:text-[#f4dbb7]">03 / FIND HELP</p>
              <h3 className="text-lg font-bold text-[#211d32] dark:text-[#fff9ff]">Find help</h3>
              <p className="mt-1 text-sm leading-relaxed text-[#5b4937] dark:text-[#f4dbb7]">Browse these directories independently of any screening result.</p>
              <div className="mt-1 grid">
                <Link href="/therapists" className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[#5d3d25] underline underline-offset-4 dark:text-[#fae5c9]">Find a California therapist <span aria-hidden="true">&rarr;</span></Link>
                <Link href="/facilities" className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[#5d3d25] underline underline-offset-4 dark:text-[#fae5c9]">Find U.S. substance use treatment <span aria-hidden="true">&rarr;</span></Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      <ToolGrid
        tools={TOOLS}
        toolCategories={TOOL_CATEGORIES}
        targetedScreenings={[]}
      />

      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-16" aria-labelledby="choose-a-path">
        <h2 id="choose-a-path" className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-50 mb-3">
          Choose the path that fits what you need
        </h2>
        <p className="max-w-3xl text-neutral-600 dark:text-neutral-300 leading-relaxed mb-7">
          Start with a published screener, an original educational exercise, practical recovery support, or implementation resources for professional teams. Every tool states its evidence, ownership, privacy behavior, and limits.
        </p>
        <div className="grid gap-5 md:grid-cols-2">
          <article className="rounded-2xl border-2 border-sage-500 bg-sage-50 p-6 shadow-sm dark:border-sage-600 dark:bg-sage-950/30 md:row-span-2">
            <p className="text-xs font-bold uppercase tracking-wider text-sage-700 dark:text-sage-300">Primary focus</p>
            <h3 className="mt-2 font-serif text-2xl font-bold text-neutral-900 dark:text-neutral-50">Substance use and recovery</h3>
            <p className="mt-3 text-neutral-700 dark:text-neutral-300 leading-relaxed">
              Explore alcohol screening information, recovery planning tools, withdrawal-safety education, and practical worksheets. These resources do not diagnose a substance use disorder or replace treatment.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/screening-tools#alcohol-substance" className="btn-primary">Alcohol and substance-use tools</Link>
              <Link href="/screening-tools#recovery-tools" className="btn-secondary">Recovery calculators and plans</Link>
            </div>
          </article>
          <article className="card p-6">
            <h3 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">Published mental-health screeners</h3>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">Explore source-linked screeners and information-only instrument pages. A screening result is not a diagnosis.</p>
            <Link href="/screening-tools#choose-a-tool" className="mt-4 inline-flex min-h-[44px] items-center font-semibold text-sage-700 hover:underline dark:text-sage-400">Choose a screener &rarr;</Link>
          </article>
          <article className="card p-6">
            <h3 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">Educational self-checks and skills</h3>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">Use clearly labeled original exercises for reflection, coping practice, planning, and everyday well-being.</p>
            <Link href="/screening-tools#coping" className="mt-4 inline-flex min-h-[44px] items-center font-semibold text-sage-700 hover:underline dark:text-sage-400">Browse educational tools &rarr;</Link>
          </article>
          <article className="card p-6 md:col-start-2">
            <h3 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">For professional teams</h3>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">Use the free, no-health-data screening implementation checklist and instrument rights guide for your own screening pages.</p>
            <Link href="/for-professionals/screening-implementation-checklist" className="mt-4 inline-flex min-h-[44px] items-center font-semibold text-sage-700 hover:underline dark:text-sage-400">Professional resources &rarr;</Link>
          </article>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-16">
        <h2 className="sr-only">Why trust our tools</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-6">
              <div className="w-10 h-10 rounded-xl bg-sage-50 dark:bg-sage-950/30 text-sage-600 dark:text-sage-400 flex items-center justify-center mb-4">
                {f.icon}
              </div>
              <h3 className="font-semibold text-neutral-800 dark:text-neutral-100 mb-2">{f.title}</h3>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Answer-first brand and navigation summary */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-16" aria-labelledby="what-is-mindcheck-tools">
        <div className="card p-6 sm:p-8">
          <h2 id="what-is-mindcheck-tools" className="text-2xl font-bold text-neutral-900 dark:text-neutral-50 mb-3">
            What is MindCheck Tools?
          </h2>
          <p className="text-base text-neutral-700 dark:text-neutral-300 leading-relaxed mb-3">
            MindCheck Tools is a free, no-signup collection of published mental health and substance use screeners, clearly labeled educational self-reflection tools, and practical worksheets. Interactive answers are processed in your browser and are not intentionally sent to MindCheck Tools.
          </p>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed mb-5">
            These resources provide education and screening context, not a diagnosis, medical advice, treatment, or emergency care. Instrument sources, reuse boundaries, scoring methods, and limitations are disclosed on the relevant pages.
          </p>
          <nav aria-label="MindCheck Tools overview" className="flex flex-wrap gap-x-5 gap-y-3 text-sm">
            <Link href="/screening-tools" className="font-semibold text-sage-700 dark:text-sage-400 underline underline-offset-2">
              Browse all maintained tools
            </Link>
            <Link href="/methodology" className="font-semibold text-sage-700 dark:text-sage-400 underline underline-offset-2">
              How content is reviewed
            </Link>
            <Link href="/clinical-evidence" className="font-semibold text-sage-700 dark:text-sage-400 underline underline-offset-2">
              Review source evidence
            </Link>
            <Link href="/for-professionals/screening-implementation-checklist" className="font-semibold text-sage-700 dark:text-sage-400 underline underline-offset-2">
              Professional implementation resources
            </Link>
          </nav>
        </div>
      </section>



      {/* GEO Content Sections */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8 [&>section]:border-b [&>section]:border-[#ded6e8] [&>section]:pb-8 dark:[&>section]:border-[#484053]">

        <section>
          <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-50 mb-4">
            How do mental health screening tools work?
          </h2>
          <p className="text-base text-neutral-700 dark:text-neutral-300 leading-relaxed mb-4">
            Published screeners use established questionnaires and source-based scoring. Original tools are labeled as educational self-checks with site-defined reflection ranges. Neither type provides a diagnosis.
          </p>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed mb-3">
            Instruments such as the PHQ-9 and GAD-7 have published validation studies and are used as one part of clinical screening. Their accuracy varies by population and setting, so a score should be interpreted with symptoms, functioning, history, and professional judgment. See the{" "}
            <Link href="/clinical-evidence" className="text-sage-600 dark:text-sage-400 underline underline-offset-2">clinical evidence directory</Link>{" "}
            for source studies and reported limitations.
          </p>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
            On MindCheck Tools, screening answers and scores are processed locally and are not intentionally sent to us. A few optional worksheets and recovery tools save entries in local browser storage only when their page says so.
          </p>
        </section>

        <section>
          <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-50 mb-4">
            What is the difference between a screening tool and a diagnosis?
          </h2>
          <p className="text-base text-neutral-700 dark:text-neutral-300 leading-relaxed mb-4">
            A screening tool identifies patterns that may suggest a condition. Only a licensed clinician can provide a diagnosis after a comprehensive evaluation.
          </p>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed mb-3">
            Screening results can support a more informed conversation with a healthcare provider, but they are only a starting point. A clinician can consider context the questionnaire cannot capture, including medical conditions, medications, duration, functioning, and safety.
          </p>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
            If symptoms persist, interfere with daily life, or concern you even when a score is low, seek professional evaluation. Do not wait for a questionnaire result when there is an urgent safety concern.
          </p>
        </section>

        <section>
          <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-50 mb-4">
            Are these screening tools free, and what is the privacy boundary?
          </h2>
          <p className="text-base text-neutral-700 dark:text-neutral-300 leading-relaxed mb-4">
            Tools can be used without payment or an account. Screening answers and scores are processed locally and are not intentionally sent to MindCheck Tools.
          </p>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
            Scoring logic runs locally using client-side JavaScript. Some optional worksheets and recovery trackers can retain entries in your browser so they work across visits; those pages disclose local storage before use.
          </p>
        </section>

        <section>
          <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-50 mb-4">
            When should I seek immediate help?
          </h2>
          <p className="text-base font-semibold text-red-700 dark:text-red-400 leading-relaxed mb-4">
            In the United States, call or text the 988 Suicide &amp; Crisis Lifeline for crisis support. If there is immediate danger, call your local emergency number. Outside the U.S., use local crisis services.
          </p>
          <ul className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed space-y-2 mb-6">
            <li>
              <strong>988 Suicide and Crisis Lifeline (U.S.)</strong>, call{" "}
              <a href="tel:988" className="text-sage-600 dark:text-sage-400 underline underline-offset-2">988</a>
              {" "}or <a href="sms:988" className="text-sage-600 dark:text-sage-400 underline underline-offset-2">text 988</a> (free, 24/7)
            </li>
            <li>
              <strong>Crisis Text Line (U.S.)</strong>, text HOME to{" "}
              <a href="sms:741741" className="text-sage-600 dark:text-sage-400 underline underline-offset-2">741741</a>
              {" "}(free, 24/7)
            </li>
            <li>
              <strong>SAMHSA National Helpline (U.S.)</strong>, {" "}
              <a href="tel:18006624357" className="text-sage-600 dark:text-sage-400 underline underline-offset-2">1-800-662-4357</a>
              {" "}(free, confidential, 24/7 treatment referrals)
            </li>
          </ul>
          <p className="text-sm mb-6">
            <a href="/crisis-resources" className="inline-flex min-h-[44px] items-center underline underline-offset-2">Find U.S. and international crisis resources</a>
          </p>
          <div className="border-t border-neutral-200 dark:border-neutral-700 pt-6">
            <h3 className="font-semibold text-neutral-700 dark:text-neutral-300 text-sm mb-3">Further reading</h3>
            <ul className="text-sm space-y-1">
              <li>
                <a href="https://www.nimh.nih.gov" target="_blank" rel="nofollow noopener noreferrer" className="text-sage-600 dark:text-sage-400 underline underline-offset-2">
                  National Institute of Mental Health (NIMH)
                </a>
                {" "}, nimh.nih.gov
              </li>
              <li>
                <a href="https://www.samhsa.gov/find-help/national-helpline" target="_blank" rel="nofollow noopener noreferrer" className="text-sage-600 dark:text-sage-400 underline underline-offset-2">
                  SAMHSA National Helpline
                </a>
                {" "}, samhsa.gov
              </li>
              <li>
                <a href="https://www.who.int/health-topics/mental-health" target="_blank" rel="nofollow noopener noreferrer" className="text-sage-600 dark:text-sage-400 underline underline-offset-2">
                  WHO Mental Health Resources
                </a>
                {" "}, who.int/mental_health
              </li>
            </ul>
          </div>
        </section>

      </div>

      {/* Privacy Callout */}
      <section className="bg-[#302541] dark:bg-[#302541]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-white mb-4">
              How local processing works
            </h2>
            <p className="text-white/80 leading-relaxed mb-3">
              Screening answers and scores are processed locally and are not intentionally sent to MindCheck Tools. Optional local-saving tools disclose when an entry can remain in this browser. Ordinary website requests can still create hosting records. Prints, downloads, copies, device or browser sync, backups, and shared-browser or device access are outside this boundary.
            </p>
            <p className="text-white/60 text-sm">
              MindCheck Tools does not display ads or use Google Analytics. One exception to the no-ads rule: the recommended-reading page carries Bookshop.org affiliate links, disclosed on that page. Cookie-free aggregate measurement is limited to selected non-sensitive pages and receives no screening answers or scores. No account or login is required. Ordinary website request records are described in the notice below.
            </p>
            <p className="mt-4 text-sm">
              <Link
                href="/consumer-health-data-privacy"
                className="font-semibold text-white underline underline-offset-4 hover:text-white/80"
              >
                Read our Consumer Health Data Privacy Notice
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Newsletter Signup (non-sensitive page; see NewsletterSignup) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-20">
        <div className="max-w-2xl mx-auto">
          <NewsletterSignup />
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-20">
        <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-50 mb-8">
          Frequently Asked Questions About Mental Health Screenings
        </h2>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              faqJsonLd([
                {
                  question: "Which pages use published screening instruments?",
                  answer: "Pages such as the PHQ-9, GAD-7, AUDIT, and AUDIT-C implement published screening instruments with their source-based questions and scoring. Other pages are explicitly labeled as original educational self-checks. Neither type replaces professional evaluation.",
                },
                {
                  question: "What is the PHQ-9 used for?",
                  answer: "The PHQ-9 (Patient Health Questionnaire-9) is a 9-question depression symptom screener. Scores range from 0 to 27, with higher scores reflecting more self-reported symptoms. A score of 10 is a commonly studied screening cutoff, but symptoms, functioning, and safety matter at every score. This tool does not provide a diagnosis.",
                },
                {
                  question: "What is the difference between the AUDIT and AUDIT-C?",
                  answer: "The AUDIT is a 10-question alcohol-risk screening instrument developed through a World Health Organization collaborative project. The AUDIT-C is a separately studied 3-question subset focused on consumption. Both are screens, not alcohol use disorder diagnoses.",
                },
                {
                  question: "Who should use these mental health screening tools?",
                  answer: "These tools are for adults who want to better understand their mental health or substance use patterns. They are not intended for use by children, as diagnostic tools, or as a replacement for professional clinical assessment. In the United States, call or text 988 for crisis support. Elsewhere, use local crisis services. In immediate danger, call your local emergency number.",
                },
                {
                  question: "What should I do if my screening score is high?",
                  answer: "A high score indicates that your symptoms may warrant professional evaluation, it does not mean you have a diagnosis. We recommend sharing your results with a licensed mental health professional, your primary care physician, or, in the United States, calling SAMHSA's National Helpline at 1-800-662-4357 for free, confidential treatment referrals.",
                },
              ])
            ),
          }}
        />
        <div className="divide-y divide-[#ded6e8] border-y border-[#ded6e8] dark:divide-[#484053] dark:border-[#484053]">
          {[
            {
              q: "Which pages use published screening instruments?",
              a: "Pages such as the PHQ-9, GAD-7, AUDIT, and AUDIT-C implement published screening instruments with their source-based questions and scoring. Other pages are explicitly labeled as original educational self-checks. Neither type replaces professional evaluation.",
            },
            {
              q: "What is the PHQ-9 used for?",
              a: "The PHQ-9 (Patient Health Questionnaire-9) is a 9-question depression symptom screener. Scores range from 0 to 27, with higher scores reflecting more self-reported symptoms. A score of 10 is a commonly studied screening cutoff, but symptoms, functioning, and safety matter at every score. This tool does not provide a diagnosis.",
            },
            {
              q: "What is the difference between the AUDIT and AUDIT-C?",
              a: "The AUDIT is a 10-question alcohol-risk screening instrument developed through a World Health Organization collaborative project. The AUDIT-C is a separately studied 3-question subset focused on consumption. Both are screens, not alcohol use disorder diagnoses.",
            },
            {
              q: "Who should use these mental health screening tools?",
              a: "These tools are for adults who want to better understand their mental health or substance use patterns. They are not intended for use by children, as diagnostic tools, or as a replacement for professional clinical assessment. In the United States, call or text 988 for crisis support. Elsewhere, use local crisis services. In immediate danger, call your local emergency number.",
            },
            {
              q: "What should I do if my screening score is high?",
              a: "A high score indicates that your symptoms may warrant professional evaluation, it does not mean you have a diagnosis. We recommend sharing your results with a licensed mental health professional, your primary care physician, or, in the United States, calling SAMHSA's National Helpline at 1-800-662-4357 for free, confidential treatment referrals.",
            },
          ].map((faq) => (
            <div key={faq.q} className="py-5 sm:py-6">
              <h3 className="font-serif font-semibold text-neutral-800 dark:text-neutral-100 mb-2">
                {faq.q}
              </h3>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
