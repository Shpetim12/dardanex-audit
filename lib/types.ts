export type Strategy = "mobile" | "desktop";

export type MetricId = "lcp" | "cls" | "inp" | "tbt" | "fcp" | "si";

export interface Metric {
  id: MetricId;
  /** Raw numeric value: milliseconds, or unitless for CLS. */
  value: number;
  /** Human readable value, e.g. "2.4 s". */
  display: string;
  pass: boolean;
  /** "field" = real-user data (CrUX), "lab" = Lighthouse run. */
  source: "lab" | "field";
}

export interface Opportunity {
  id: string;
  title: string;
  description: string;
  /** Estimated time savings in ms (0 if only byte savings are known). */
  savingsMs: number;
  /** Estimated byte savings (0 if unknown). */
  savingsBytes: number;
  displayValue?: string;
  score: number | null;
}

export interface Diagnostic {
  id: string;
  title: string;
  description: string;
  displayValue?: string;
  score: number | null;
}

export type ResourceType = "script" | "stylesheet" | "image" | "font" | "document" | "media" | "other";

export interface ResourceBreakdownItem {
  type: ResourceType;
  requests: number;
  bytes: number;
}

export interface StrategyResult {
  score: number;
  metrics: Metric[];
  opportunities: Opportunity[];
  diagnostics: Diagnostic[];
  resources: ResourceBreakdownItem[];
  totalBytes: number;
  totalRequests: number;
  thirdPartyBytes: number;
}

/** Full trimmed audit, stored in audit_cache. Never sent to the client before the lead gate. */
export interface FullAudit {
  url: string;
  finalUrl: string;
  fetchedAt: string;
  mobile: StrategyResult;
  desktop: StrategyResult;
}

export interface FreeStrategyResult {
  score: number;
  metrics: Metric[];
  topOpportunities: Opportunity[];
}

/** What /api/audit returns: the free part of the report. */
export interface FreeAudit {
  url: string;
  finalUrl: string;
  fetchedAt: string;
  cached: boolean;
  mobile: FreeStrategyResult;
  desktop: FreeStrategyResult;
  locked: {
    opportunities: number;
    diagnostics: number;
  };
}

export type ApiErrorCode =
  | "invalid_url"
  | "unreachable"
  | "quota"
  | "rate_limited"
  | "timeout"
  | "invalid_input"
  | "not_found"
  | "server";

export interface ApiError {
  error: ApiErrorCode;
  message?: string;
}
