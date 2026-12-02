import type { Dictionary } from "./i18n";
import type { Diagnostic, Opportunity } from "./types";

export type RecKey = keyof Dictionary["recs"];

/** Maps Lighthouse audit ids (legacy audits + Lighthouse 12/13 insights) to a recommendation bucket. */
const RULES: Array<[RegExp, RecKey]> = [
  [/image|webp|avif|offscreen|responsive|animated-content|lcp-discovery/, "images"],
  [/font/, "fonts"],
  [/layout-shift|cls-culprits|unsized|non-composited/, "layout"],
  [/third-part|facade/, "thirdParty"],
  [/cache|ttl/, "caching"],
  [/server-response|document-latency|redirect|text-compression|http2|preconnect|network-dependency|critical-request/, "server"],
  [/css|render-blocking/, "css"],
  [/javascript|bootup|mainthread|long-task|legacy|duplicated|forced-reflow|interaction|polyfill/, "javascript"],
  [/dom-size/, "dom"],
];

export function categorize(id: string): RecKey | null {
  for (const [re, key] of RULES) if (re.test(id)) return key;
  return null;
}

/** Ordered, de-duplicated recommendation keys based on what failed (most impactful first). */
export function buildRecommendations(opps: Opportunity[], diags: Diagnostic[], max = 4): RecKey[] {
  const out: RecKey[] = [];
  for (const item of [...opps, ...diags]) {
    const key = categorize(item.id);
    if (key && !out.includes(key)) out.push(key);
    if (out.length >= max) break;
  }
  if (out.length < max) out.push("general");
  return out;
}
