import type { Metadata } from "next";
import Link from "next/link";
import { createMetadata, breadcrumbJsonLd, SITE_URL } from "@/lib/metadata";
import { SITE_AUTHOR } from "@/config/author";

const LAST_REVIEWED = "2026-08-02";

export const metadata: Metadata = createMetadata({
  path: "/disclaimer",
  title: "Disclaimer, Not a Substitute for Professional Care",
  description:
    "MindCheck Tools provides free screening tools for educational purposes only. Results are not a diagnosis. Always consult a qualified professional.",
});

export default function DisclaimerPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", url: SITE_URL },
              { name: "Disclaimer", url: `${SITE_URL}/disclaimer` },
            ])
          ),
        }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <header className="mb-10 border-b border-neutral-200 dark:border-neutral-800 pb-8">
          <h1 className="font-serif text-display font-bold text-neutral-900 dark:text-neutral-50 mb-4">
            Disclaimer
          </h1>
          <p className="text-neutral-500 dark:text-neutral-400 leading-relaxed">
            Last reviewed: <time dateTime={LAST_REVIEWED}>August 2, 2026</time>
          </p>
        </header>

        <div className="lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10 lg:items-start">
          <nav aria-label="On this page" className="mb-8 lg:mb-0">
            <div className="lg:sticky lg:top-24 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 sm:p-5">
              <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">On this page</p>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed">
              <li><a href="#important" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">Important</a></li>
              <li><a href="#not-a-medical-or-clinical-service" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">Not a medical or clinical service</a></li>
              <li><a href="#screening-results-are-informational" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">Screening results are informational</a></li>
              <li><a href="#no-professional-client-relationship" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">No professional-client relationship</a></li>
              <li><a href="#crisis-and-emergency-situations" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">Crisis and emergency situations</a></li>
              <li><a href="#accuracy-and-completeness" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">Accuracy and completeness</a></li>
              <li><a href="#third-party-resources" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">Third-party resources</a></li>
              <li><a href="#limitation-of-liability" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">Limitation of liability</a></li>
              <li><a href="#your-responsibility" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">Your responsibility</a></li>
              <li><a href="#related-policies" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">Related policies</a></li>
              <li><a href="#contact" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">Contact</a></li>
              </ul>
            </div>
          </nav>


        <div className="prose-mh space-y-8">
          {/* Key message */}
          <div className="card p-6 sm:p-8 border-sage-200 dark:border-sage-800">
            <h2 id="important" className="font-serif text-xl font-semibold text-sage-700 dark:text-sage-400 mt-0 mb-3">
              Important
            </h2>
            <p className="text-lg leading-relaxed">
              <strong>No tool on this site can diagnose a condition.</strong> Some pages implement published screening instruments; others are original educational reflection tools, worksheets, or calculators. Results should never replace professional evaluation, advice, or care from a qualified healthcare provider.
            </p>
          </div>

          <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="not-a-medical-or-clinical-service">Not a medical or clinical service</h2>
            <p>
              MindCheck Tools is not a healthcare provider, therapy practice, or medical service. The site includes a mix of published screening instruments, such as the PHQ-9, GAD-7, AUDIT, and AUDIT-C, plus original educational self-reflection tools, calculators, and worksheets. Original tools are not presented as validated diagnostic instruments.
            </p>
            <p>
              <strong>No tool on this site can provide a diagnosis.</strong> Only a qualified mental health professional or healthcare provider can assess, evaluate, and offer a clinical opinion about your mental health or substance use.
            </p>
          </section>

          <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="screening-results-are-informational">Screening results are informational</h2>
            <p>
              Published screeners identify the source used for scoring and interpretation. Original educational tools use clearly labeled site-defined summaries rather than clinical thresholds. Neither kind of result accounts for a full history, physical health, context, clinician observation, or differential diagnosis. When used for self-reflection:
            </p>
            <ul>
              <li>Results may indicate areas worth discussing with a professional</li>
              <li>A low score does not guarantee the absence of a condition</li>
              <li>A high score does not confirm the presence of a condition</li>
              <li>Many factors, including how you feel on a given day, can influence your responses</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="no-professional-client-relationship">No professional-client relationship</h2>
            <p>
              Using any tool on this site does not create a therapeutic, counseling, medical, or professional-client relationship between you and MindCheck Tools, its contributors, or its reviewers. A named reviewer provides editorial source, scoring, limitation, and safety review within the scope stated on the reviewer profile; that reviewer is not providing individual clinical services through this website.
            </p>
          </section>

          <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="crisis-and-emergency-situations">Crisis and emergency situations</h2>
            <p>
              <strong>If you are in crisis or experiencing a mental health emergency, do not rely on this website.</strong> Contact emergency services or a crisis resource immediately:
            </p>
            <ul>
              <li><strong>988 Suicide &amp; Crisis Lifeline:</strong> Call or text <strong>988</strong> (available 24/7)</li>
              <li><strong>SAMHSA National Helpline:</strong> <strong>1-800-662-4357</strong> (free, confidential, 24/7)</li>
              <li><strong>Crisis Text Line:</strong> Text <strong>HOME</strong> to <strong>741741</strong></li>
              <li><strong>Emergency services:</strong> Call <strong>911</strong></li>
            </ul>
          </section>

          <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="accuracy-and-completeness">Accuracy and completeness</h2>
            <p>
              Maintained screening pages are checked against identified source publications and reviewed for source alignment, limitations, and safety language by{" "}
              <Link href="/about/jason-ramirez">
                {SITE_AUTHOR.name}, {SITE_AUTHOR.credential}
              </Link>
              . That review does not guarantee that every page is error-free or current at all times. Mental health research evolves, clinical guidance changes, and individual circumstances vary. Verify health decisions with a qualified healthcare professional.
            </p>
          </section>

          <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="third-party-resources">Third-party resources</h2>
            <p>
              This site links to external resources including crisis hotlines, government agencies, and professional organizations. We are not responsible for the content, accuracy, or availability of these external sites. Inclusion of a link does not imply endorsement of all content on that site.
            </p>
          </section>

          <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="limitation-of-liability">Limitation of liability</h2>
            <p>
              To the fullest extent permitted by law, MindCheck Tools and its contributors shall not be liable for any direct, indirect, incidental, consequential, or special damages arising from the use of, or inability to use, the tools or information provided on this site. This includes, but is not limited to, any decisions made or actions taken based on screening results.
            </p>
          </section>

          <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="your-responsibility">Your responsibility</h2>
            <p>
              By using this site, you acknowledge that:
            </p>
            <ul>
              <li>You are using these tools voluntarily and for personal informational purposes</li>
              <li>You understand that results are not a diagnosis or professional recommendation</li>
              <li>You will seek professional help if your results or experiences concern you</li>
              <li>You will contact emergency services if you are in immediate danger</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="related-policies">Related policies</h2>
            <p>
              For information about how we handle your data, see our{" "}
              <Link href="/privacy">Privacy Policy</Link>. For how published screeners and original reflection tools are distinguished, see our{" "}
              <Link href="/methodology">Methodology</Link>. For terms governing your use of the site, see our{" "}
              <Link href="/terms">Terms of Use</Link>. For details about cookies, see our{" "}
              <Link href="/cookies">Cookie Policy</Link>.
            </p>
          </section>

          <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="contact">Contact</h2>
            <p>
              If you have questions about this disclaimer, please contact us at:
            </p>
            <p>
              <strong>Email:</strong> privacy@mindchecktools.com
            </p>
          </section>

          <div className="card p-6 sm:p-8 bg-sage-50 dark:bg-sage-950/20 border-sage-200 dark:border-sage-800">
            <p className="text-sm text-sage-700 dark:text-sage-400 leading-relaxed m-0">
              <strong>Our mission:</strong> MindCheck Tools exists to make mental health screening free, private, and accessible. We encourage everyone to use these tools as a starting point, not an endpoint, in understanding their well-being.
            </p>
          </div>
        </div>
        </div>
      </div>
    </>
  );
}
