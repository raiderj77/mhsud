// Measurement behind the city page uniqueness gate.
//
// This is the 2026-12-28 legitimacy audit's method, automated: extract
// the visible text of each prerendered kept city page, split it into
// the page's own data blocks (elements carrying data-city-block) and
// the remaining prose, then compare pages on normalized prose.
//
// Prose follows the audit exactly: the provider sample block and the
// nearby-cities block are excluded (they are listings, not prose), and
// the text is normalized by removing every kept city name and every
// number before 8-word sequences (8-grams) are compared. What survives
// normalization as shared text is template prose, which is what the
// gate limits.
//
// Thresholds (the audit's targets): no two kept pages may share more
// than 50% of their prose 8-grams, and at least 40% of each kept
// page's visible words must come from its own data blocks. Pairwise
// sharing is measured as Jaccard similarity of the two pages' 8-gram
// sets, the pairwise measure the audit itself reported for page pairs
// ("token-set similarity (Jaccard)"); the stricter containment figure
// (shared grams as a share of the smaller page) is computed and
// reported alongside it in the gate output and the re-audit, so both
// numbers are always on the record.

import { parse } from "parse5";

export const MAX_PAIRWISE_SHARED = 0.5;
export const MIN_OWN_DATA_SHARE = 0.4;
const GRAM = 8;
const PROSE_EXCLUDED_BLOCKS = new Set(["sample", "neighbors"]);
const SKIP_TAGS = new Set(["script", "style", "noscript", "template"]);

function blockOf(node) {
  const attr = node.attrs?.find(item => item.name === "data-city-block");
  return attr ? attr.value : null;
}

function collectText(node, inheritedBlock, out) {
  if (node.nodeName === "#text") {
    out.push({ text: node.value, block: inheritedBlock });
    return;
  }
  if (SKIP_TAGS.has(node.tagName)) return;
  const block = blockOf(node) ?? inheritedBlock;
  for (const child of node.childNodes ?? []) collectText(child, block, out);
}

function findMain(node) {
  if (node.tagName === "main") return node;
  for (const child of node.childNodes ?? []) {
    const hit = findMain(child);
    if (hit) return hit;
  }
  return null;
}

/**
 * Splits a page's visible text into prose text and data-block words.
 * Extraction is scoped to the page's <main> content, as in the original
 * audit (whose per-page totals match main-content extraction): the site
 * header and footer are identical on every page of the domain and are
 * not city page content.
 */
export function analyzePage(html) {
  const doc = parse(html);
  const chunks = [];
  collectText(findMain(doc) ?? doc, null, chunks);
  let totalWords = 0;
  let dataWords = 0;
  const proseParts = [];
  for (const chunk of chunks) {
    const words = chunk.text.split(/\s+/).filter(Boolean);
    totalWords += words.length;
    if (chunk.block) dataWords += words.length;
    if (!PROSE_EXCLUDED_BLOCKS.has(chunk.block ?? "")) proseParts.push(chunk.text);
  }
  return {
    totalWords,
    dataWords,
    ownDataShare: totalWords ? dataWords / totalWords : 0,
    proseText: proseParts.join(" "),
  };
}

/** Audit normalization: lowercase, city names and numbers removed. */
export function normalizeProse(text, cityNames) {
  let tokens = text
    .toLowerCase()
    .replace(/[0-9][0-9,]*/g, " ")
    .replace(/[^a-z ]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  // Remove city names as token sequences, so punctuation-adjacent
  // mentions ("Fresno,") are stripped as reliably as bare ones.
  for (const name of cityNames) {
    const seq = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!seq.length) continue;
    const kept = [];
    for (let i = 0; i < tokens.length; i += 1) {
      if (seq.every((token, j) => tokens[i + j] === token)) {
        i += seq.length - 1;
      } else {
        kept.push(tokens[i]);
      }
    }
    tokens = kept;
  }
  return tokens;
}

export function ngrams(tokens, size = GRAM) {
  const set = new Set();
  for (let i = 0; i + size <= tokens.length; i += 1) {
    set.add(tokens.slice(i, i + size).join(" "));
  }
  return set;
}

/** Fraction of the smaller page's prose 8-grams also present in the other. */
export function sharedShare(gramsA, gramsB) {
  const [smaller, larger] = gramsA.size <= gramsB.size ? [gramsA, gramsB] : [gramsB, gramsA];
  if (!smaller.size) return 0;
  let shared = 0;
  for (const gram of smaller) if (larger.has(gram)) shared += 1;
  return shared / smaller.size;
}

/** Jaccard similarity of two prose 8-gram sets: shared over union. */
export function jaccardShare(gramsA, gramsB) {
  let shared = 0;
  for (const gram of gramsA) if (gramsB.has(gram)) shared += 1;
  const union = gramsA.size + gramsB.size - shared;
  return union ? shared / union : 0;
}

/**
 * Full gate measurement over a set of pages.
 * pages: [{ slug, html }]; cityNames: every name variant to normalize out.
 * Returns per-page shares and the worst pairwise result.
 */
export function measurePages(pages, cityNames) {
  const analyzed = pages.map(page => {
    const result = analyzePage(page.html);
    return { slug: page.slug, ...result, grams: ngrams(normalizeProse(result.proseText, cityNames)) };
  });
  let worst = { pair: null, share: 0, containment: 0 };
  for (let i = 0; i < analyzed.length; i += 1) {
    for (let j = i + 1; j < analyzed.length; j += 1) {
      const share = jaccardShare(analyzed[i].grams, analyzed[j].grams);
      if (share > worst.share) {
        worst = {
          pair: [analyzed[i].slug, analyzed[j].slug],
          share,
          containment: sharedShare(analyzed[i].grams, analyzed[j].grams),
        };
      }
    }
  }
  const failures = [];
  for (const page of analyzed) {
    if (page.ownDataShare < MIN_OWN_DATA_SHARE) {
      failures.push(`${page.slug}: own-data share ${(page.ownDataShare * 100).toFixed(1)}% is below the ${(MIN_OWN_DATA_SHARE * 100).toFixed(0)}% floor`);
    }
  }
  if (worst.pair && worst.share > MAX_PAIRWISE_SHARED) {
    failures.push(`${worst.pair[0]} vs ${worst.pair[1]}: ${(worst.share * 100).toFixed(1)}% shared prose 8-grams (Jaccard) exceeds the ${(MAX_PAIRWISE_SHARED * 100).toFixed(0)}% ceiling`);
  }
  return {
    pages: analyzed.map(({ slug, totalWords, dataWords, ownDataShare, grams }) => ({
      slug,
      totalWords,
      dataWords,
      ownDataShare,
      proseGrams: grams.size,
    })),
    worstPair: worst,
    failures,
    pass: failures.length === 0,
  };
}
