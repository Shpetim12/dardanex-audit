import "server-only";
import type {
  ApiErrorCode,
  Diagnostic,
  FreeAudit,
  FullAudit,
  Metric,
  Opportunity,
  ResourceBreakdownItem,
  ResourceType,
  Strategy,
  StrategyResult,
} from "./types";

const PSI_ENDPOINT = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";
/** Per-request timeout. Both strategies run in parallel, so this stays under the 60s function limit. */
const PSI_TIMEOUT_MS = 52_000;

export class AuditError extends Error {
  constructor(
    public code: ApiErrorCode,
    message?: string,
  ) {
    super(message ?? code);
  }
}

/* ---------------------------- Minimal PSI typings ---------------------------- */

interface LhAudit {
  id: string;
  title: string;
  description?: string;
  score: number | null;
  scoreDisplayMode?: string;
  displayValue?: string;
  numericValue?: number;
  metricSavings?: Record<string, number>;
  details?: {
    type?: string;
    overallSavingsMs?: number;
    overallSavingsBytes?: number;
    items?: Array<Record<string, unknown>>;
  };
}

interface PsiResponse {
  id?: string;
  loadingExperience?: CruxBlock;
  originLoadingExperience?: CruxBlock;
  lighthouseResult?: {
    finalUrl?: string;
    finalDisplayedUrl?: string;
    runtimeError?: { code?: string; message?: string };
    categories?: {
      performance?: {
        score: number | null;
        auditRefs?: Array<{ id: string; weight?: number; group?: string }>;
      };
    };
    audits?: Record<string, LhAudit>;
  };
  error?: { code?: number; message?: string; errors?: Array<{ reason?: string; message?: string }> };
}

interface CruxBlock {
  metrics?: Record<string, { percentile?: number; category?: string }>;
}

/* --------------------------------- Fetching --------------------------------- */

async function runStrategy(url: string, strategy: Strategy, apiKey: string): Promise<PsiResponse> {
  const params = new URLSearchParams({ url, strategy, category: "performance", key: apiKey });

  let res: Response;
  try {
    res = await fetch(`${PSI_ENDPOINT}?${params.toString()}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(PSI_TIMEOUT_MS),
      headers: { Accept: "application/json" },
    });
  } catch (err) {
    const name = (err as Error)?.name;
    if (name === "TimeoutError" || name === "AbortError") throw new AuditError("timeout");
    throw new AuditError("server", `PSI network error: ${(err as Error)?.message}`);
  }

  let body: PsiResponse;
  try {
    body = (await res.json()) as PsiResponse;
  } catch {
    throw new AuditError(res.status === 429 ? "quota" : "server", `PSI returned non-JSON (HTTP ${res.status})`);
  }

  if (!res.ok || body.error) {
    throw mapPsiError(res.status, body);
  }

  const runtimeError = body.lighthouseResult?.runtimeError;
  if (runtimeError?.code && runtimeError.code !== "NO_ERROR") {
    throw new AuditError("unreachable", `Lighthouse runtime error: ${runtimeError.code}`);
  }

  return body;
}

function mapPsiError(status: number, body: PsiResponse): AuditError {
  const msg = body.error?.message ?? "";
  const reasons = (body.error?.errors ?? []).map((e) => e.reason ?? "").join(",");
  const detail = `PSI HTTP ${status}: ${msg} [${reasons}]`;

  if (status === 429 || /rateLimitExceeded|dailyLimitExceeded|quota/i.test(reasons + msg)) {
    return new AuditError("quota", detail);
  }
  if (/timed? ?out|DEADLINE_EXCEEDED/i.test(msg)) return new AuditError("timeout", detail);
  if (
    /FAILED_DOCUMENT_REQUEST|ERRORED_DOCUMENT_REQUEST|DNS_FAILURE|NO_FCP|NOT_HTML|DOCUMENT_REQUEST|PROTOCOL_TIMEOUT|NO_NAVSTART|PAGE_HUNG|INSECURE_DOCUMENT_REQUEST|Unable to process request/i.test(
      msg,
    )
  ) {
    return new AuditError("unreachable", detail);
  }
  if (status === 400 && /url/i.test(msg)) return new AuditError("invalid_url", detail);
  if (status === 400) return new AuditError("unreachable", detail);
  // 403 = bad/restricted API key; 5xx = Google side. Both are our problem, not the user's.
  return new AuditError("server", detail);
}

/** Runs mobile + desktop in parallel and returns the trimmed result. */
export async function runAudit(url: string): Promise<FullAudit> {
  const apiKey = process.env.PAGESPEED_API_KEY;
  if (!apiKey) throw new AuditError("server", "PAGESPEED_API_KEY is not set");

  const [mobileRes, desktopRes] = await Promise.allSettled([
    runStrategy(url, "mobile", apiKey),
    runStrategy(url, "desktop", apiKey),
  ]);

  if (mobileRes.status === "rejected") throw mobileRes.reason;
  if (desktopRes.status === "rejected") throw desktopRes.reason;

  const lh = mobileRes.value.lighthouseResult;
  return {
    url,
    finalUrl: lh?.finalDisplayedUrl || lh?.finalUrl || url,
    fetchedAt: new Date().toISOString(),
    mobile: trimStrategy(mobileRes.value),
    desktop: trimStrategy(desktopRes.value),
  };
}

/* --------------------------------- Trimming --------------------------------- */

function trimStrategy(psi: PsiResponse): StrategyResult {
  const lh = psi.lighthouseResult;
  const audits = lh?.audits ?? {};
  const perf = lh?.categories?.performance;
  if (!lh || !perf || perf.score == null) {
    throw new AuditError("unreachable", "Lighthouse returned no performance score");
  }

  const finalUrl = lh.finalDisplayedUrl || lh.finalUrl || psi.id || "";
  const { opportunities, diagnostics } = extractFindings(perf.auditRefs ?? [], audits);
  const breakdown = extractResources(audits, finalUrl);

  return {
    score: Math.round(perf.score * 100),
    metrics: extractMetrics(psi, audits),
    opportunities,
    diagnostics,
    ...breakdown,
  };
}

function formatMs(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(1)} s`;
}

function extractMetrics(psi: PsiResponse, audits: Record<string, LhAudit>): Metric[] {
  const metrics: Metric[] = [];

  const lab = (id: Metric["id"], auditId: string, threshold?: number) => {
    const a = audits[auditId];
    if (!a || typeof a.numericValue !== "number") return;
    const v = a.numericValue;
    const isCls = id === "cls";
    metrics.push({
      id,
      value: v,
      display: isCls ? String(Number(v.toFixed(3))) : formatMs(v),
      // Core Web Vitals use the official thresholds; other lab metrics use Lighthouse's own scoring.
      pass: threshold !== undefined ? v <= threshold : (a.score ?? 0) >= 0.9,
      source: "lab",
    });
  };

  lab("lcp", "largest-contentful-paint", 2500);
  lab("cls", "cumulative-layout-shift", 0.1);

  // INP only exists as real-user (CrUX) data. Fall back to lab TBT when the site has no field data.
  const inp =
    psi.loadingExperience?.metrics?.INTERACTION_TO_NEXT_PAINT?.percentile ??
    psi.originLoadingExperience?.metrics?.INTERACTION_TO_NEXT_PAINT?.percentile;
  if (typeof inp === "number") {
    metrics.push({ id: "inp", value: inp, display: formatMs(inp), pass: inp <= 200, source: "field" });
  } else {
    lab("tbt", "total-blocking-time");
  }

  lab("fcp", "first-contentful-paint", 1800);
  lab("si", "speed-index");
  return metrics;
}

function cleanDescription(text = ""): string {
  let out = text
    .replace(/\[([^\]]+)\]\((?:[^()]|\([^)]*\))*\)/g, "$1") // markdown links -> text
    .replace(/\s*Learn (more|how)[^.]*\.?\s*$/i, "")
    .replace(/`/g, "")
    .trim();
  if (out.length > 320) out = out.slice(0, 317).trimEnd() + "…";
  return out;
}

const SKIP_GROUPS = new Set(["metrics", "hidden", "budgets"]);
const SKIP_MODES = new Set(["notApplicable", "manual", "error"]);

function extractFindings(
  refs: Array<{ id: string; group?: string }>,
  audits: Record<string, LhAudit>,
): { opportunities: Opportunity[]; diagnostics: Diagnostic[] } {
  // Lighthouse 12+ ships "insights" that supersede the legacy "opportunities".
  // Prefer insights when present so the same issue isn't listed twice.
  const hasInsights = refs.some((r) => r.group === "insights");

  const opportunities: Opportunity[] = [];
  const diagnostics: Diagnostic[] = [];
  const seen = new Set<string>();

  for (const ref of refs) {
    if (!ref.group || SKIP_GROUPS.has(ref.group)) continue;
    if (hasInsights && ref.group === "load-opportunities") continue;
    const a = audits[ref.id];
    if (!a || seen.has(a.id)) continue;
    if (a.scoreDisplayMode && SKIP_MODES.has(a.scoreDisplayMode)) continue;
    if (typeof a.score !== "number" || a.score >= 0.9) continue;
    seen.add(a.id);

    const ms =
      a.details?.overallSavingsMs ??
      Math.max(0, a.metricSavings?.LCP ?? 0, a.metricSavings?.FCP ?? 0, a.metricSavings?.TBT ?? 0);
    const bytes = a.details?.overallSavingsBytes ?? 0;

    const base = {
      id: a.id,
      title: a.title,
      description: cleanDescription(a.description),
      displayValue: a.displayValue,
      score: a.score,
    };

    if (ms > 0 || bytes > 0) {
      opportunities.push({ ...base, savingsMs: Math.round(ms), savingsBytes: Math.round(bytes) });
    } else {
      diagnostics.push(base);
    }
  }

  opportunities.sort((x, y) => y.savingsMs - x.savingsMs || y.savingsBytes - x.savingsBytes);
  diagnostics.sort((x, y) => (x.score ?? 1) - (y.score ?? 1));
  return { opportunities, diagnostics };
}

const TYPE_MAP: Record<string, ResourceType> = {
  script: "script",
  stylesheet: "stylesheet",
  image: "image",
  font: "font",
  document: "document",
  media: "media",
};

function siteKey(hostname: string): string {
  const parts = hostname.toLowerCase().replace(/^www\./, "").split(".");
  // Good-enough registrable domain (handles co.uk-style 2-letter SLDs loosely).
  const n = parts.length >= 3 && parts[parts.length - 2].length <= 3 && parts[parts.length - 1].length === 2 ? 3 : 2;
  return parts.slice(-n).join(".");
}

function extractResources(
  audits: Record<string, LhAudit>,
  finalUrl: string,
): Pick<StrategyResult, "resources" | "totalBytes" | "totalRequests" | "thirdPartyBytes"> {
  const buckets = new Map<ResourceType, ResourceBreakdownItem>();
  const add = (type: ResourceType, requests: number, bytes: number) => {
    const b = buckets.get(type) ?? { type, requests: 0, bytes: 0 };
    b.requests += requests;
    b.bytes += bytes;
    buckets.set(type, b);
  };

  let firstParty = "";
  try {
    firstParty = siteKey(new URL(finalUrl).hostname);
  } catch {
    /* ignore */
  }

  let thirdPartyBytes = 0;
  const items = audits["network-requests"]?.details?.items;

  if (Array.isArray(items) && items.length) {
    for (const it of items) {
      const bytes = Number(it.transferSize) || 0;
      const rt = String(it.resourceType ?? "").toLowerCase();
      add(TYPE_MAP[rt] ?? "other", 1, bytes);
      try {
        if (firstParty && siteKey(new URL(String(it.url)).hostname) !== firstParty) thirdPartyBytes += bytes;
      } catch {
        /* data: urls etc. */
      }
    }
  } else {
    // Fallback for Lighthouse versions without network-requests details.
    for (const it of audits["resource-summary"]?.details?.items ?? []) {
      const rt = String(it.resourceType ?? "");
      const bytes = Number(it.transferSize) || 0;
      if (rt === "total") continue;
      if (rt === "third-party") {
        thirdPartyBytes = bytes;
        continue;
      }
      add(TYPE_MAP[rt] ?? "other", Number(it.requestCount) || 0, bytes);
    }
  }

  const resources = Array.from(buckets.values()).sort((a, b) => b.bytes - a.bytes);
  return {
    resources,
    totalBytes: resources.reduce((s, r) => s + r.bytes, 0),
    totalRequests: resources.reduce((s, r) => s + r.requests, 0),
    thirdPartyBytes,
  };
}

/* ------------------------------ Free projection ------------------------------ */

export function toFreeAudit(full: FullAudit, cached: boolean): FreeAudit {
  const free = (s: StrategyResult) => ({
    score: s.score,
    metrics: s.metrics,
    topOpportunities: s.opportunities.slice(0, 3),
  });
  return {
    url: full.url,
    finalUrl: full.finalUrl,
    fetchedAt: full.fetchedAt,
    cached,
    mobile: free(full.mobile),
    desktop: free(full.desktop),
    locked: {
      opportunities: Math.max(full.mobile.opportunities.length, full.desktop.opportunities.length),
      diagnostics: Math.max(full.mobile.diagnostics.length, full.desktop.diagnostics.length),
    },
  };
}
