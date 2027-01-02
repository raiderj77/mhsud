import type { Metadata } from "next";
import { createMetadata, breadcrumbJsonLd, SITE_URL } from "@/lib/metadata";
import { CookieSettingsButton } from "./CookieSettingsButton";

export const metadata: Metadata = createMetadata({
  path: "/cookies",
  title: "Cookie Policy, What Cookies We Use and Why",
  description:
    "MindCheck Tools cookie and browser-storage policy: Global Privacy Control, local tool storage, privacy-safe aggregate analytics, and no display advertising.",
  keywords: [
    "cookie policy", "browser storage", "privacy controls",
    "GDPR cookie compliance", "CCPA cookie disclosure",
  ],
});

const COOKIE_TABLE = [
  {
    category: "Essential",
    consent: "Not required",
    cookies: [
      { name: "mh-theme", purpose: "Legacy item from the former light/dark option. The site is light only now, and nothing on the site reads or sets this preference. It may remain in your browser from an earlier visit, and you can delete it in your browser settings.", duration: "Persistent (localStorage)", provider: "MindCheck Tools" },
      { name: "empire_gpc", purpose: "Remembers a Global Privacy Control signal so any enabled analytics stays off", duration: "30 days (cookie)", provider: "MindCheck Tools" },
    ],
  },
  {
    category: "Browser storage (not cookies)",
    consent: "Tool choice",
    cookies: [
      { name: "mct-safety-plan, mct-thought-records, mct-worry-*", purpose: "Keeps a safety plan, optionally saved thought records, or a worry log available in this browser", duration: "Until reset or site data is cleared", provider: "MindCheck Tools" },
      { name: "mct-recovery-checkins, mindcheck_sobriety_*", purpose: "Keeps recovery check-ins, sobriety date, and optional spending estimate in this browser", duration: "Until reset or site data is cleared", provider: "MindCheck Tools" },
    ],
  },
];

export default function CookiePolicyPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd([{ name: "Home", url: SITE_URL }, { name: "Cookie Policy", url: `${SITE_URL}/cookies` }])) }} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <header className="mb-10 border-b border-neutral-200 dark:border-neutral-800 pb-8">
          <h1 className="font-serif text-display font-bold text-neutral-900 dark:text-neutral-50 mb-3">Cookie Policy</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">Last updated: November 21, 2026 (theme preference correction)</p>
        </header>

        <div className="lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10 lg:items-start">
          <nav aria-label="On this page" className="mb-8 lg:mb-0">
            <div className="lg:sticky lg:top-24 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 sm:p-5">
              <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">On this page</p>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed">
              <li><a href="#what-are-cookies" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">What are cookies?</a></li>
              <li><a href="#how-we-use-cookies" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">How we use cookies</a></li>
              <li><a href="#cookies-we-use" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">Cookies we use</a></li>
              <li><a href="#managing-your-preferences" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">Managing your preferences</a></li>
              <li><a href="#google-analytics-and-advertising" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">Google Analytics and advertising</a></li>
              <li><a href="#cookie-free-aggregate-measurement" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">Cookie-free aggregate measurement</a></li>
              <li><a href="#your-rights" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">Your rights</a></li>
              <li><a href="#changes-to-this-policy" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">Changes to this policy</a></li>
              <li><a href="#contact" className="text-neutral-600 dark:text-neutral-300 hover:text-sage-700 dark:hover:text-sage-400 hover:underline">Contact</a></li>
              </ul>
            </div>
          </nav>


        <div className="prose-mh space-y-8">
          <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="what-are-cookies">What are cookies?</h2>
            <p>
              Cookies are small text files placed on your device by websites you visit. They can remember preferences or help measure site use. Some cookies are &quot;first-party&quot; (set by the site you&apos;re visiting) and some are &quot;third-party&quot; (set by other services). MindCheck Tools does not display ads or load advertising networks.
            </p>
          </section>

          <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="how-we-use-cookies">How we use cookies</h2>
            <p>
              MindCheck Tools uses a minimal number of cookies. <strong>The application does not use cookies to store or read screening responses.</strong> Questionnaire scoring happens in client-side JavaScript, and answers and scores are not intentionally sent to MindCheck Tools. Ordinary page requests can still create hosting records.
            </p>
            <p>
              LocalStorage is browser storage, not a cookie. The safety plan, CBT thought record,
              worry-time scheduler, daily recovery check-in, and sobriety calculator use it only
              after you choose to enter or save tool data. That information stays available to the
              browser profile until you reset the tool or clear site data, and other users of the
              same browser profile may be able to see it.
            </p>
            <p>
              MindCheck Tools does not use Google Analytics or display advertising. The application&apos;s cookie-free Vercel Web Analytics and self-hosted Umami configurations are described separately below because, when enabled for the production project, neither sets a browser cookie.
            </p>
          </section>

          <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="cookies-we-use">Cookies we use</h2>
            <div className="not-prose space-y-6">
              {COOKIE_TABLE.map((cat) => (
                <div key={cat.category}>
                  <div className="flex items-center gap-2 mb-3">
                    <h3 className="text-base font-semibold text-neutral-800 dark:text-neutral-100">{cat.category}</h3>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cat.consent === "Not required" ? "bg-sage-50 dark:bg-sage-950/30 text-sage-600 dark:text-sage-400" : "bg-warm-50 dark:bg-warm-950/30 text-warm-600 dark:text-warm-400"}`}>
                      Consent: {cat.consent}
                    </span>
                  </div>
                  <div
                    className="overflow-x-auto"
                    role="region"
                    aria-label={`${cat.category} cookie details`}
                    tabIndex={0}
                  >
                    <table className="w-full text-sm border border-sand-200 dark:border-neutral-700 rounded-lg overflow-hidden">
                      <thead>
                        <tr className="bg-sand-100 dark:bg-night-700">
                          <th className="text-left p-3 font-semibold text-neutral-700 dark:text-neutral-200">Cookie</th>
                          <th className="text-left p-3 font-semibold text-neutral-700 dark:text-neutral-200">Purpose</th>
                          <th className="text-left p-3 font-semibold text-neutral-700 dark:text-neutral-200">Duration</th>
                          <th className="text-left p-3 font-semibold text-neutral-700 dark:text-neutral-200">Provider</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cat.cookies.map((c) => (
                          <tr key={c.name} className="border-t border-sand-200 dark:border-neutral-700">
                            <td className="p-3 font-mono text-xs text-neutral-600 dark:text-neutral-300">{c.name}</td>
                            <td className="p-3 text-neutral-500 dark:text-neutral-400">{c.purpose}</td>
                            <td className="p-3 text-neutral-500 dark:text-neutral-400">{c.duration}</td>
                            <td className="p-3 text-neutral-500 dark:text-neutral-400">{c.provider}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="browser-controls" className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="managing-your-preferences">Managing your preferences</h2>
            <p>
              You can clear cookies and local storage through your browser settings. Each persistent local tool also provides an appropriate reset or delete control.
            </p>
            <div className="not-prose mt-4">
              <CookieSettingsButton />
            </div>
          </section>

          <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="google-analytics-and-advertising">Google Analytics and advertising</h2>
            <p>MindCheck Tools does not use Google Analytics, Google Consent Mode, or display advertising. There is no analytics or advertising consent cookie.</p>
          </section>

          <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="cookie-free-aggregate-measurement">Cookie-free aggregate measurement</h2>
            <p>
              When enabled for the production project, Vercel Web Analytics counts aggregate visitors and page views without setting cookies. The application permits it only on a fixed allowlist of topic-neutral trust, policy, professional, and commercial pages. Assessment, result, crisis, condition-specific, blog-detail, and interactive-tool routes are excluded.
            </p>
            <p>
              The implementation removes query strings and fragments from the event URL, sends no custom events, and suppresses events when Global Privacy Control is active. Vercel documents that an allowed page-view data point may include event time, path and route, browser-supplied referrer, coarse city/region/country, operating system and version, browser and version, device type, and analytics-script version. Vercel also documents that it determines a visitor with a request-derived hash that resets after 24 hours. Because this service does not place a cookie, it is not listed in the cookie table above.
            </p>
            <p>
              We also run Umami, an open-source analytics tool hosted on our own server account, as a second aggregate counter on the same allowlist. Umami is cookie-free and uses no local storage. For an allowed page view it records the allowlisted page path (query strings and fragments are removed before anything is sent), the site that referred you (reduced to that site&apos;s address only), browser and device type, language, screen size, and the approximate country or region derived from your IP address; the IP address itself is not stored. Umami is never loaded on sensitive routes and sends nothing when Global Privacy Control is active. Because Umami does not place a cookie, it is not listed in the cookie table above either.
            </p>
          </section>

          <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="your-rights">Your rights</h2>
            <p>
              <strong>If you are in the European Economic Area (EEA) or United Kingdom:</strong> MindCheck Tools does not place Google Analytics or advertising cookies. Applicable privacy rights and ordinary hosting disclosures are described in the Privacy Policy.
            </p>
            <p>
              <strong>If you are in California:</strong> Under the CCPA/CPRA, you have the right to opt out of the &quot;sale&quot; or &quot;sharing&quot; of personal information, which may include certain cookie-based data collection. We honor the Global Privacy Control (GPC) signal. If your browser sends a GPC signal, we treat it as a request to opt out.
            </p>
            <p>
              <strong>Everywhere else:</strong> The same technical controls apply regardless of jurisdiction. There is no analytics consent banner. If Vercel Web Analytics or Umami is enabled, it runs only on the fixed non-sensitive allowlist described above, and Global Privacy Control suppresses it.
            </p>
          </section>

          <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="changes-to-this-policy">Changes to this policy</h2>
            <p>
              We will update this policy when cookie or storage practices change. MindCheck Tools does not use Google Analytics or display advertising. The &quot;Last updated&quot; date reflects the most recent revision.
            </p>
          </section>

          <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 scroll-mt-24">
            <h2 id="contact">Contact</h2>
            <p>
              Questions about our cookie practices? Email us at <strong>privacy@mindchecktools.com</strong>.
            </p>
          </section>
        </div>
        </div>
      </div>
    </>
  );
}
