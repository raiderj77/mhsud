import type { Metadata } from "next";
import { createMetadata, articleJsonLd, faqJsonLd, breadcrumbJsonLd, SITE_URL } from "@/lib/metadata";
import { ScoreInterpretationLayout } from "@/components/ScoreInterpretationLayout";
import AnswerBlock from "@/components/AnswerBlock";
import { AuthorByline } from "@/components/AuthorByline";

const TOOL_URL = `${SITE_URL}/audit-c-score-interpretation`;

const FAQ_DATA = [
  { question: "What does an AUDIT-C score of 4 mean?", answer: "An AUDIT-C score of 4 is considered a positive screen for unhealthy alcohol use in men (the threshold is 3 for women). This does not mean you have an alcohol use disorder, it means your drinking pattern may carry health risks that are worth discussing with a healthcare provider. Many people who screen positive on the AUDIT-C are drinking at levels that could be reduced with brief intervention or a simple conversation with their doctor." },
  { question: "Why are AUDIT-C thresholds different for men and women?", answer: "Biological differences in how men and women metabolize alcohol account for the different thresholds. Women generally have lower body water content and produce less of the enzyme alcohol dehydrogenase, which means the same amount of alcohol produces higher blood alcohol concentrations and greater organ exposure in women. Research has established that a cutoff of 3 for women and 4 for men provides the best balance of sensitivity and specificity for identifying unhealthy drinking patterns." },
  { question: "What is the difference between the AUDIT-C and the full AUDIT?", answer: "The AUDIT-C consists of the first three questions of the full 10-question AUDIT (Alcohol Use Disorders Identification Test) developed by the World Health Organization. It focuses specifically on consumption patterns: how often you drink, how many drinks on a typical occasion, and how often you have six or more drinks. The full AUDIT adds seven questions about dependence symptoms and alcohol-related harm. The AUDIT-C is widely used as a brief initial screen, with the full AUDIT recommended for more detailed assessment." },
  { question: "Can I have a normal AUDIT-C score and still drink too much?", answer: "Yes. The AUDIT-C is a screening tool with known limitations. It may not capture binge drinking episodes that happen infrequently, drinking patterns that have recently changed, or the use of alcohol alongside medications or substances that interact with it. If you have concerns about your relationship with alcohol, those concerns are valid regardless of your screening score. Speaking with a healthcare provider can provide more personalized guidance." },
  { question: "Does a positive AUDIT-C screen mean I am an alcoholic?", answer: "No. A positive AUDIT-C screen indicates that your drinking pattern may carry health risks, it is not a label or a determination of any condition. Many people who screen positive are engaging in hazardous or harmful drinking that falls short of a clinical alcohol use disorder. The AUDIT-C identifies a spectrum of risk, and the appropriate next step varies widely. For some, a brief conversation about drinking goals is sufficient. For others, further evaluation may be recommended." },
  { question: "What is considered one standard drink?", answer: "In the United States, one standard drink contains approximately 14 grams (0.6 ounces) of pure alcohol. This is roughly equivalent to: 12 ounces of regular beer (5% alcohol), 5 ounces of wine (12% alcohol), or 1.5 ounces of distilled spirits (40% alcohol). Craft beers, large pours of wine, and mixed cocktails often contain more than one standard drink, which means people frequently underestimate their consumption without realizing it." },
  { question: "How is the AUDIT-C used in healthcare settings?", answer: "The AUDIT-C is one of the most widely used alcohol screening tools in primary care, emergency departments, and military healthcare systems. It is typically administered as part of routine health screenings. When a patient screens positive, providers may conduct a brief intervention, a short, evidence-based conversation about drinking patterns and goals, or recommend a full AUDIT assessment. Research shows that screening and brief intervention (SBI) can reduce alcohol consumption by 13\u201334% in people who drink at hazardous levels." },
  { question: "What does an AUDIT-C score of 0 mean?", answer: "An AUDIT-C score of 0 indicates that you reported no alcohol consumption. This could mean you abstain from alcohol entirely, or that you have not consumed alcohol during the time period referenced by the questions. A score of 0 requires no follow-up related to alcohol use." },
];

export const metadata: Metadata = createMetadata({
  path: "/audit-c-score-interpretation",
  title: "AUDIT-C Score Interpretation: What It Means",
  description:
    "Understand your AUDIT-C alcohol screening score. Learn what positive and negative screens mean, gender-specific thresholds, and when to talk to a provider.",
});

export default function AUDITCScoreInterpretationPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            articleJsonLd({
              title: "AUDIT-C Score Interpretation: What Your Results Mean",
              description: "Understand your AUDIT-C alcohol screening score. Learn what positive and negative screens mean, gender-specific thresholds, and when to talk to a provider.",
              url: TOOL_URL,
              datePublished: "2026-03-07",
              dateModified: "2026-12-03",
            })
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQ_DATA)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", url: SITE_URL },
              { name: "AUDIT-C Alcohol Screen", url: `${SITE_URL}/audit-c-alcohol-screen` },
              { name: "Score Interpretation", url: TOOL_URL },
            ])
          ),
        }}
      />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 mt-6">
        <AnswerBlock
          what="A guide explaining AUDIT-C scores, gender-specific thresholds, and what positive and negative results mean."
          who="Anyone who has completed the AUDIT-C screening and wants to understand their score and next steps."
          bottomLine="AUDIT-C thresholds differ by gender, understand what your specific score indicates. This tool is for informational purposes only. Not a diagnosis or a substitute for professional care."
          lastUpdated="2026-12-03"
        />
      </div>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 mt-4">
        <AuthorByline publishedDate="2026-03-07" modifiedDate="2026-12-03" />
      </div>


      <ScoreInterpretationLayout
        testName="AUDIT-C"
        testAbbreviation="AUDIT-C"
        toolPageHref="/audit-c-alcohol-screen"
        lastUpdated="December 3, 2026"
        intro={[
          "The AUDIT-C (Alcohol Use Disorders Identification Test, Consumption) is a brief three-question alcohol screening tool derived from the full 10-question AUDIT developed by the World Health Organization. It is one of the most widely validated and commonly used alcohol screening instruments in primary care, emergency departments, and population health settings worldwide.",
          "The three questions ask about: (1) how often you have a drink containing alcohol, (2) how many standard drinks you have on a typical drinking day, and (3) how often you have six or more drinks on one occasion. Each question is scored from 0 to 4, producing a total score between 0 and 12. The AUDIT-C uses different thresholds for men and women to account for biological differences in alcohol metabolism.",
          "A positive AUDIT-C screen does not mean you have an alcohol use disorder. It indicates that your pattern of alcohol consumption may carry health risks and that a conversation with a healthcare provider could be helpful. Many people who screen positive benefit from a brief intervention, a short, non-judgmental discussion about drinking patterns and personal goals.",
        ]}
        scoreRanges={[
          { range: "0\u20132", label: "Lower Risk (Below Threshold)", meaning: "No alcohol use reported at 0; scores of 1\u20132 sit below the common screening thresholds (3 or more for women, 4 or more for men)", nextStep: "No alcohol follow-up needed at 0; otherwise continue monitoring and be aware of standard drink sizes", colorClass: "bg-sage-50/50 dark:bg-sage-950/20", textColorClass: "text-sage-700 dark:text-sage-400" },
          { range: "3\u20134", label: "At-Threshold", meaning: "At or near the screening threshold used in many clinical settings (3 or more for women, 4 or more for men)", nextStep: "Consider further assessment: take the full AUDIT or discuss your drinking pattern with a healthcare provider", colorClass: "bg-warm-50/50 dark:bg-warm-950/20", textColorClass: "text-warm-700 dark:text-warm-400" },
          { range: "5\u20137", label: "Above Threshold", meaning: "Above the screening threshold used in most clinical settings", nextStep: "Taking the full 10-question AUDIT and/or speaking with a healthcare provider is encouraged", colorClass: "bg-orange-50/50 dark:bg-orange-950/20", textColorClass: "text-orange-700 dark:text-orange-400" },
          { range: "8\u201312", label: "Well Above Threshold", meaning: "Well above the screening threshold; heavy consumption strongly associated with health consequences", nextStep: "Speaking with a healthcare professional is strongly encouraged; a comprehensive assessment is recommended", colorClass: "bg-crisis-50/50 dark:bg-crisis-950/20", textColorClass: "text-crisis-700 dark:text-crisis-400" },
        ]}
        cannotTellYou={[
          "The AUDIT-C is a screening tool, not a clinical assessment. A three-question screen cannot determine whether someone has an alcohol use disorder, alcohol dependence, or any specific condition. It identifies patterns of consumption that may carry risk, but the meaning of that risk depends on your full health context, medications, family history, and individual circumstances.",
          "Your score also reflects a snapshot of your recent drinking pattern. Alcohol use can fluctuate based on social circumstances, stress, holidays, life changes, and many other factors. A single screening score does not capture the full picture of your relationship with alcohol over time. If your score does not feel representative of your typical pattern, retaking the screening at a different time can provide additional context.",
        ]}
        scoreBands={[
          {
            heading: "AUDIT-C Score 0\u20132: Below the Common Screening Thresholds",
            paragraphs: [
              "A score of 0 on the AUDIT-C indicates that you did not report any alcohol consumption. This may mean you abstain from alcohol entirely, are in recovery from an alcohol use problem, choose not to drink for personal or health reasons, or simply did not drink during the period covered by the questions. No further alcohol-related follow-up is indicated based on a score of 0. If you are in recovery and would like support, SAMHSA\u2019s National Helpline (1-800-662-4357) provides free referrals 24 hours a day, 7 days a week.",
              "Scores of 1\u20132 sit below the common screening thresholds (3 or more for women, 4 or more for men), suggesting that your current drinking pattern is below the thresholds associated with increased health risk in research studies. The National Institute on Alcohol Abuse and Alcoholism (NIAAA) defines moderate drinking as up to 1 drink per day for women and up to 2 drinks per day for men, which generally aligns with scores in this range. Even at lower levels of consumption, it is worth being aware of factors that could change your risk profile, including medications that interact with alcohol, a family history of alcohol use problems, pregnancy, and certain health conditions. No amount of alcohol is considered completely risk-free by current medical consensus.",
            ],
          },
          {
            heading: "AUDIT-C Score 3\u20134: At-Threshold",
            paragraphs: [
              "Scores in this band are at or near the screening threshold used in many clinical settings: 3 or more is a positive screen for women, and 4 or more is a positive screen for men. A score in this band does not mean you have a problem, but further reflection or a more detailed assessment may be worthwhile. The full 10-question AUDIT gives a more detailed picture than this three-question screen.",
              "At this level, a brief intervention is the evidence-based recommendation. Brief intervention is a structured, non-judgmental conversation (typically 5\u201315 minutes) in which a healthcare provider discusses your drinking pattern, provides information about health risks, and helps you set personal goals if you choose to make changes. Research consistently shows that brief intervention reduces alcohol consumption by 13\u201334% in people drinking at hazardous levels. A positive screen does not mean you need to stop drinking entirely or that you have a clinical condition; it means the conversation is worth having.",
            ],
          },
          {
            heading: "AUDIT-C Score 5\u20137: Above Threshold",
            paragraphs: [
              "Scores in the 5\u20137 range are above the screening threshold used in most clinical settings, for both women and men. This suggests that a more detailed assessment of your alcohol use would be beneficial. At this level, the full 10-question AUDIT is often recommended for a more comprehensive assessment of alcohol-related harm and dependence symptoms.",
              "Speaking with a healthcare provider about your drinking patterns is encouraged. Many people find that simply becoming aware of how much they are actually drinking, especially when they learn what counts as a standard drink, leads to natural, self-directed adjustments, and a provider can help you decide what, if anything, to change.",
            ],
          },
          {
            heading: "AUDIT-C Score 8\u201312: Well Above Threshold",
            paragraphs: [
              "Scores in the 8\u201312 range are well above the screening threshold and indicate heavy alcohol consumption that is strongly associated with health consequences including liver disease, cardiovascular problems, increased cancer risk, mental health effects, and impaired functioning in work and relationships. A comprehensive assessment by a healthcare professional is strongly recommended, and the full 10-question AUDIT is often part of that assessment.",
              "If you scored in this range, speaking with a healthcare provider is strongly encouraged. Effective support exists across a spectrum, from outpatient counseling and medication-assisted treatment to intensive programs. The right approach depends on your individual situation, and a provider can help you explore options without judgment. If you are experiencing withdrawal symptoms when you stop drinking (tremors, sweating, anxiety, insomnia), please seek medical attention, as alcohol withdrawal can be medically serious.",
            ],
          },
          {
            heading: "Understanding Gender-Specific Thresholds",
            paragraphs: [
              "The AUDIT-C uses different cutoff scores for men and women because of well-documented biological differences in alcohol metabolism. Women generally have a higher proportion of body fat and lower proportion of body water than men of similar weight, which results in higher blood alcohol concentrations from the same amount of alcohol. Women also tend to produce less alcohol dehydrogenase, the enzyme that breaks down alcohol in the stomach and liver.",
              "These biological differences mean that women experience alcohol-related health consequences at lower levels of consumption and after shorter periods of heavy drinking compared to men. The different thresholds are not a social judgment, they reflect physiological reality and help ensure the screening tool is equally accurate for both groups.",
              "Setting note: the 3 (women) and 4 (men) cutoffs above are the common thresholds in general clinical use. VA and Department of Defense clinical settings use a higher threshold of 5 or more for both sexes, so a score of 3 or 4 can be read differently depending on the care setting.",
            ],
          },
        ]}
        factorsAffecting={[
          "Social context, people tend to underestimate consumption in social settings where heavy drinking is normalized",
          "Pour size awareness, many drinks served at bars, restaurants, and homes exceed standard drink sizes (e.g., a large wine pour may be 8\u201310 oz rather than 5 oz)",
          "Recall accuracy, estimating \u201ctypical\u201d consumption can be difficult when drinking patterns are variable",
          "Recent changes, the AUDIT-C reflects recent patterns; if your drinking has recently increased or decreased, the score may not reflect your long-term pattern",
          "Craft and high-ABV beverages, craft beers (7\u201312% ABV) and cocktails with multiple spirits contain significantly more alcohol per serving than standard drinks",
          "Medications and health conditions, these do not change your score but can significantly change the health impact of the same consumption level",
        ]}
        doctorConversation={[
          "Alcohol use is one of the most common topics in primary care, and healthcare providers are trained to discuss it without judgment. Many offices already use the AUDIT-C as part of routine health screenings, so your doctor is likely familiar with the scoring system.",
          "You might say: \"I completed an AUDIT-C screening online and scored [your score]. I wanted to discuss whether my drinking pattern is something I should be paying more attention to.\" This is a straightforward, low-pressure way to start the conversation.",
          "If you are concerned about your drinking but not sure whether you want to make changes, that is completely normal and worth saying out loud. A good provider will meet you where you are. Brief intervention research shows that even one conversation about alcohol use can lead to meaningful reductions in consumption. You do not need to have a crisis to benefit from the conversation.",
        ]}
        faqs={FAQ_DATA}
        relatedTools={[
          { name: "Take the AUDIT-C", description: "Free, private 3-question brief alcohol screen", href: "/audit-c-alcohol-screen" },
          { name: "Full AUDIT Self-Check", description: "10-question WHO alcohol use screening tool", href: "/audit-alcohol-test" },
          { name: "CAGE-AID Questionnaire", description: "4-question substance use screening tool", href: "/cage-aid-substance-abuse-screening" },
        ]}
        sources={[
          { text: "Bush, K., et al. (1998). The AUDIT alcohol consumption questions (AUDIT-C): An effective brief screening test for problem drinking. Archives of Internal Medicine, 158(16), 1789\u20131795.", url: "https://pubmed.ncbi.nlm.nih.gov/9738608/" },
          { text: "Bradley, K. A., et al. (2007). AUDIT-C as a brief screen for alcohol misuse in primary care. Alcoholism: Clinical and Experimental Research, 31(7), 1208\u20131217.", url: "https://pubmed.ncbi.nlm.nih.gov/17451397/" },
          { text: "NIAAA, Drinking Levels Defined.", url: "https://www.niaaa.nih.gov/alcohol-health/overview-alcohol-consumption/moderate-binge-drinking" },
          { text: "SAMHSA, Screening, Brief Intervention, and Referral to Treatment (SBIRT).", url: "https://www.samhsa.gov/sbirt" },
        ]}
      />
    </>
  );
}
