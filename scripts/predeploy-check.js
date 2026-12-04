/**
 * predeploy-check.js — MindCheckTools release guard
 * Validates privacy, public discovery files, legal pages, focused navigation,
 * security headers, review-date hygiene, and maintained external references.
 * Exit code 1 on failure, 0 on pass.
 */

import { readFileSync, existsSync, readdirSync } from "fs";
import { resolve, dirname, relative } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
let failures = 0;

function pass(msg) {
  console.log(`  ✅ ${msg}`);
}

function fail(msg) {
  console.error(`  ❌ ${msg}`);
  failures++;
}

function check(label, fn) {
  console.log(`\n🔍 ${label}`);
  fn();
}

function walkFiles(dir, pattern = /\.(ts|tsx|js|mjs)$/) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) return walkFiles(full, pattern);
    return entry.isFile() && pattern.test(entry.name) ? [full] : [];
  });
}

check("No display-ad or GA runtime", () => {
  for (const file of ["public/ads.txt", "ads.txt", "src/components/AdSlot.tsx"]) {
    if (existsSync(resolve(ROOT, file))) fail(`Display-ad artifact must not exist: ${file}`);
  }
  if (failures === 0) pass("Ad seller files and component absent");

  const runtimeFiles = [
    ...walkFiles(resolve(ROOT, "src")),
    resolve(ROOT, "next.config.mjs"),
    resolve(ROOT, ".env.example"),
  ].filter(existsSync);

  const forbidden = [
    /ca-pub-[0-9]+/i,
    /G-[A-Z0-9]{8,}/,
    /googlesyndication/i,
    /adsbygoogle/i,
    /google-adsense-account/i,
    /googletagmanager\.com\/gtag/i,
    /NEXT_PUBLIC_ADSENSE_/,
    /NEXT_PUBLIC_GOOGLE_CERTIFIED_CMP_READY/,
  ];

  const hits = [];
  for (const file of runtimeFiles) {
    const source = readFileSync(file, "utf-8");
    for (const pattern of forbidden) {
      if (pattern.test(source)) hits.push(`${relative(ROOT, file)} matches ${pattern}`);
    }
  }

  if (hits.length === 0) pass("No GA4/AdSense runtime identifiers found");
  else {
    for (const hit of hits) console.error(`  ${hit}`);
    fail("Google analytics/display-ad runtime identifiers remain in production source");
  }
});

check("robots.txt", () => {
  const p = resolve(ROOT, "public/robots.txt");
  if (!existsSync(p)) return fail("public/robots.txt missing");
  const content = readFileSync(p, "utf-8");

  const requiredCrawlers = [
    "OAI-SearchBot",
    "ChatGPT-User",
    "Claude-SearchBot",
    "PerplexityBot",
    "Applebot-Extended",
    "DuckAssistBot",
    "Amazonbot",
    "Meta-WebIndexer",
  ];
  for (const crawler of requiredCrawlers) {
    if (content.includes(crawler)) pass(`${crawler} rule present`);
    else fail(`${crawler} rule missing from robots.txt`);
  }

  if (/User-agent:\s*Bytespider\s*\n\s*Disallow:\s*\//.test(content)) pass("Bytespider blocked");
  else fail("Bytespider not blocked in robots.txt");

  if (/User-agent:\s*Meta-ExternalAgent\s*\n\s*Allow:\s*\//.test(content)) pass("Meta-ExternalAgent allowed");
  else fail("Meta-ExternalAgent not allowed in robots.txt");

  // Crawl-delay removed per WS1 (Jason ruling 2026-12-03): the Bing delay gated ChatGPT + Meta AI.
  if (/Crawl-delay/i.test(content)) fail("Crawl-delay present in robots.txt (removed per WS1 2026-12-03)");
  else pass("No Crawl-delay (removed per WS1 2026-12-03)");

  if (content.includes("Disallow: /facilities/api/") && content.includes("Disallow: /therapists/api/"))
    pass("Nested API disallows present");
  else fail("Nested API disallows missing from robots.txt");

  if (content.includes("sitemap.xml")) pass("Sitemap reference present");
  else fail("Sitemap reference missing from robots.txt");

  // Grouped policy (WS1, RFC 9309 s2.2.1): named groups do not inherit
  // the * group's rules, so every allowed group must repeat all five
  // private-path disallows itself. This parses the actual groups instead
  // of testing that a crawler name merely appears.
  const PRIVATE_PATHS = ["/api/", "/admin/", "/private/", "/facilities/api/", "/therapists/api/"];
  const groups = [];
  let currentGroup = null;
  for (const rawLine of content.split("\n")) {
    const line = rawLine.trim();
    const ua = line.match(/^User-agent:\s*(.+)$/i);
    if (ua) {
      if (!currentGroup || currentGroup.rules.length > 0) {
        currentGroup = { agents: [], rules: [] };
        groups.push(currentGroup);
      }
      currentGroup.agents.push(ua[1].trim());
    } else if (currentGroup && /^(Allow|Disallow):/i.test(line)) {
      currentGroup.rules.push(line.replace(/\s+/g, " "));
    }
  }
  const failuresBeforeGroups = failures;
  for (const group of groups) {
    if (group.rules.includes("Disallow: /")) continue;
    if (!group.rules.includes("Allow: /")) continue;
    for (const path of PRIVATE_PATHS) {
      if (!group.rules.includes(`Disallow: ${path}`)) {
        fail(`robots group (${group.agents.join(", ")}) is allowed but missing Disallow: ${path}`);
      }
    }
  }
  if (failures === failuresBeforeGroups) pass("Every allowed robots group carries all five private-path disallows");
  for (const blocked of ["CCBot", "Bytespider"]) {
    const g = groups.find((grp) => grp.agents.some((a) => a.toLowerCase() === blocked.toLowerCase()));
    if (g && g.rules.includes("Disallow: /")) pass(`${blocked} fully blocked`);
    else fail(`${blocked} group is not a full Disallow: / block`);
  }
});

check("llms.txt", () => {
  const p = resolve(ROOT, "public/llms.txt");
  if (!existsSync(p)) return fail("public/llms.txt missing");
  const content = readFileSync(p, "utf-8");
  if (content.length > 100) pass("llms.txt present and has content");
  else fail("llms.txt exists but appears empty or too short");
});

check("Legal pages", () => {
  for (const page of ["privacy", "terms", "consumer-health-data-privacy", "cookies"]) {
    const tsx = resolve(ROOT, `src/app/${page}/page.tsx`);
    const jsx = resolve(ROOT, `src/app/${page}/page.jsx`);
    if (existsSync(tsx) || existsSync(jsx)) pass(`/${page} page exists`);
    else fail(`/${page} page missing`);
  }
});

check("Focused footer links", () => {
  const footerPath = resolve(ROOT, "src/components/Footer.tsx");
  if (!existsSync(footerPath)) return fail("Footer.tsx not found");
  const footer = readFileSync(footerPath, "utf-8");

  const unrelatedPortfolioSites = [
    "fibertools.app",
    "flipmycase.com",
    "contractextract.com",
    "medicalbillreader.com",
    "creatorrevenuecalculator.com",
    "taxbreaktools.com",
    "524tracker.com",
    "aibusinessalternative.com",
  ];
  for (const site of unrelatedPortfolioSites) {
    if (!footer.includes(site)) pass(`No unrelated portfolio link to ${site}`);
    else fail(`Unrelated portfolio link to ${site} remains in Footer`);
  }
  for (const route of ["/screening-tools", "/for-professionals", "/clinical-evidence", "/methodology", "/crisis-resources", "/privacy"]) {
    if (footer.includes(route)) pass(`Focused footer route ${route}`);
    else fail(`Missing focused footer route ${route}`);
  }
});

check("Security headers", () => {
  let configContent = "";
  for (const name of ["next.config.mjs", "next.config.js", "next.config.ts"]) {
    const p = resolve(ROOT, name);
    if (existsSync(p)) {
      configContent = readFileSync(p, "utf-8");
      break;
    }
  }
  if (!configContent) return fail("No next.config file found");

  for (const header of [
    "Strict-Transport-Security",
    "X-Content-Type-Options",
    "X-Frame-Options",
    "Referrer-Policy",
    "Permissions-Policy",
    "Content-Security-Policy",
  ]) {
    if (configContent.includes(header)) pass(`${header} configured`);
    else fail(`${header} missing from next.config`);
  }
});

check("Dynamic dateModified guard", () => {
  const files = walkFiles(resolve(ROOT, "src"), /\.(ts|tsx)$/);
  const hits = [];
  for (const file of files) {
    const lines = readFileSync(file, "utf-8").split("\n");
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (
        (line.includes("dateModified") && line.includes("new Date(")) ||
        line.includes("modifiedDate={new Date(")
      ) {
        hits.push(`${relative(ROOT, file)}:${i + 1}  ${line.trim()}`);
      }
    }
  }

  if (hits.length === 0) pass("No dynamic dateModified found");
  else {
    for (const hit of hits) console.error(`  ${hit}`);
    fail("Dynamic dateModified detected. Use a static YYYY-MM-DD review date.");
  }
});

check("Maintained external references", () => {
  const content = walkFiles(resolve(ROOT, "src"), /\.(ts|tsx)$/)
    .map((file) => readFileSync(file, "utf-8"))
    .join("\n");
  const retiredUrls = [
    "ads.google.com/settings",
    "cdc.gov/niosh/topics/stress/default.html",
    "nimh.nih.gov/health/topics/stress",
    "med.stanford.edu/news/all-news/2023/01/breathing-exercises.html",
    "va.gov/wholehealthlibrary/tools/grounding-techniques.asp",
    "samhsa.gov/nctic",
    "who.int/publications/i/item/audit-the-alcohol-use-disorders-identification-test",
    "beckinstitute.org/about/aaron-t-beck-md",
    "nia.nih.gov/health/caregiving/caregiver-health",
    "cdc.gov/reproductivehealth/depression",
    "who.int/news-room/fact-sheets/detail/maternal-mental-health",
  ];
  const hits = retiredUrls.filter((url) => content.includes(url));
  for (const url of hits) fail(`Retired external destination remains: ${url}`);
  if (hits.length === 0) pass("Retired external destinations are absent");
});

check("Excluded instrument absence", () => {
  // The instrument whose rights holder denied a public license on
  // 2026-11-27 is permanently excluded: no page, listing, schema entry,
  // or public file may name it. Word-boundary patterns keep clinician
  // surnames in the generated registry data (outside this scan) from
  // tripping the gate.
  const files = [
    ...walkFiles(resolve(ROOT, "src"), /\.(ts|tsx|js|mjs)$/),
    ...walkFiles(resolve(ROOT, "public"), /\.(ts|tsx|js|mjs|txt)$/),
  ];
  const patterns = [/\bDAST\b/, /DAST-10/, /what-is-the-dast-test/];
  const hits = [];
  for (const file of files) {
    const source = readFileSync(file, "utf-8");
    for (const pattern of patterns) {
      if (pattern.test(source)) hits.push(`${relative(ROOT, file)} matches ${pattern}`);
    }
  }
  if (hits.length === 0) pass("Permanently excluded instrument absent from src/ and public/");
  else {
    for (const hit of hits) console.error(`  ${hit}`);
    fail("Permanently excluded instrument appears in source or public files");
  }
});

check("No unapproved third-party analytics or pixels", () => {
  const runtimeFiles = [
    ...walkFiles(resolve(ROOT, "src")),
    resolve(ROOT, "next.config.mjs"),
  ].filter(existsSync);
  const forbidden = [
    /plausible\.io/i,
    /mixpanel\.com/i,
    /hotjar\.com/i,
    /posthog/i,
    /usefathom\.com/i,
    /matomo|piwik/i,
    /clarity\.ms/i,
    /connect\.facebook\.net/i,
    /snap\.licdn\.com/i,
    /analytics\.tiktok\.com/i,
    /cdn\.amplitude\.com/i,
    /cdn\.segment\.com/i,
  ];
  const hits = [];
  for (const file of runtimeFiles) {
    const source = readFileSync(file, "utf-8");
    for (const pattern of forbidden) {
      if (pattern.test(source)) hits.push(`${relative(ROOT, file)} matches ${pattern}`);
    }
  }
  if (hits.length === 0) pass("No unapproved third-party analytics or ad pixels found");
  else {
    for (const hit of hits) console.error(`  ${hit}`);
    fail("Unapproved third-party analytics or pixel runtime remains in production source");
  }
});

check("Standing prices and dead products", () => {
  const scanFiles = [
    ...walkFiles(resolve(ROOT, "src"), /\.(ts|tsx|js|mjs)$/),
    ...walkFiles(resolve(ROOT, "public"), /\.txt$/),
  ];
  const joined = scanFiles.map((f) => readFileSync(f, "utf-8")).join("\n");
  if (/\$249\b/.test(joined)) fail("Dead $249 review price appears in source or public files");
  else pass("Dead $249 price absent");
  if (/Readiness Review/.test(joined)) fail("Dead Readiness Review product appears in source or public files");
  else pass("Dead Readiness Review product absent");

  const therapistPricing = ["src/app/therapists/pricing/page.tsx", "src/app/therapists/claim/page.tsx"]
    .filter((f) => existsSync(resolve(ROOT, f)))
    .map((f) => readFileSync(resolve(ROOT, f), "utf-8"))
    .join("\n");
  if (/\$15\b/.test(therapistPricing)) pass("Standing $15 clinician price present on therapist pricing surfaces");
  else fail("Standing $15 clinician price missing from therapist pricing surfaces");

  const facilityPricingPath = resolve(ROOT, "src/app/facilities/pricing/page.tsx");
  if (existsSync(facilityPricingPath) && /\$45\b/.test(readFileSync(facilityPricingPath, "utf-8")))
    pass("Standing $45 facility price present on facilities pricing page");
  else fail("Standing $45 facility price missing from facilities pricing page");
});

check("Checkout stays closed in source", () => {
  const envExample = resolve(ROOT, ".env.example");
  if (existsSync(envExample)) {
    if (/^NEXT_PUBLIC_FACILITY_SERVICES_ORDER_URL=\S/m.test(readFileSync(envExample, "utf-8")))
      fail("Checkout order URL is set in .env.example; checkout opens only through the gated env change");
    else pass("Checkout order URL unset in .env.example");
  }
  const hardcoded = walkFiles(resolve(ROOT, "src"), /\.(ts|tsx|js|mjs)$/)
    .filter((f) => /NEXT_PUBLIC_FACILITY_SERVICES_ORDER_URL\s*\|\|\s*["']https?/.test(readFileSync(f, "utf-8")));
  if (hardcoded.length) fail(`Checkout order URL hardcoded in: ${hardcoded.map((f) => relative(ROOT, f)).join(", ")}`);
  else pass("No hardcoded checkout order URL fallback in source");
});

console.log("\n" + "=".repeat(50));
if (failures > 0) {
  console.error(`\n💥 ${failures} check(s) FAILED — fix before deploying.\n`);
  process.exit(1);
}
console.log("\n🎉 All predeploy checks passed.\n");
