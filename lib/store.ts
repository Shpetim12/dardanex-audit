import "server-only";
import { createHash } from "node:crypto";
import { getSupabaseAdmin } from "./supabase";
import type { FullAudit } from "./types";

export const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
export const RATE_LIMIT_MAX = 5; // audits ...
export const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // ... per hour per IP

/*
 * A small in-memory layer sits in front of Supabase. It is per-instance only, so it is
 * NOT the source of truth in production; it just saves round-trips and keeps local dev
 * working if Supabase isn't configured yet.
 */
// Kept on globalThis so /api/audit and /api/lead share it (Next dev bundles each route separately).
const g = globalThis as typeof globalThis & {
  __auditMemCache?: Map<string, { at: number; data: FullAudit }>;
  __auditMemHits?: Map<string, number[]>;
};
const memCache: Map<string, { at: number; data: FullAudit }> = (g.__auditMemCache ??= new Map());
const memHits: Map<string, number[]> = (g.__auditMemHits ??= new Map());
const MEM_MAX = 200;

function memSet(key: string, data: FullAudit) {
  if (memCache.size >= MEM_MAX) {
    const oldest = memCache.keys().next().value;
    if (oldest !== undefined) memCache.delete(oldest);
  }
  memCache.set(key, { at: Date.now(), data });
}

const auditKey = (url: string) => `audit:${url}`;

/* --------------------------------- Audit cache -------------------------------- */

/**
 * @param maxAgeMs  Max age to accept. Pass Infinity to accept any age (used by the lead route,
 *                  which only needs the report the user already saw).
 */
export async function getCachedAudit(url: string, maxAgeMs = CACHE_TTL_MS): Promise<FullAudit | null> {
  const key = auditKey(url);
  const mem = memCache.get(key);
  if (mem && Date.now() - mem.at <= maxAgeMs) return mem.data;

  const sb = getSupabaseAdmin();
  if (!sb) return null;

  const { data, error } = await sb
    .from("audit_cache")
    .select("data, updated_at")
    .eq("cache_key", key)
    .maybeSingle();

  if (error) {
    console.error("[cache] read failed:", error.message);
    return null;
  }
  if (!data) return null;

  const age = Date.now() - new Date(data.updated_at as string).getTime();
  if (age > maxAgeMs) return null;
  return data.data as FullAudit;
}

export async function setCachedAudit(url: string, audit: FullAudit): Promise<void> {
  const key = auditKey(url);
  memSet(key, audit);

  const sb = getSupabaseAdmin();
  if (!sb) return;

  const { error } = await sb
    .from("audit_cache")
    .upsert({ cache_key: key, kind: "audit", data: audit, updated_at: new Date().toISOString() }, { onConflict: "cache_key" });
  if (error) console.error("[cache] write failed:", error.message);
}

/* --------------------------------- Rate limit --------------------------------- */

export function hashIp(ip: string): string {
  return createHash("sha256").update(`dardanex-audit:${ip}`).digest("hex");
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

/**
 * Sliding-window limiter: checks AND records a hit in one call.
 * Stored in audit_cache (kind = 'ratelimit') so it works across serverless instances.
 * Fails open (falls back to in-memory) if Supabase is unavailable, so a DB hiccup
 * never blocks real users.
 */
export async function consumeRateLimit(
  id: string,
  { scope = "", max = RATE_LIMIT_MAX, windowMs = RATE_LIMIT_WINDOW_MS }: { scope?: string; max?: number; windowMs?: number } = {},
): Promise<RateLimitResult> {
  const RATE_LIMIT_MAX = max;
  const RATE_LIMIT_WINDOW_MS = windowMs;
  const now = Date.now();
  const key = scope ? `rl:${scope}:${id}` : `rl:${id}`;
  const sb = getSupabaseAdmin();

  let hits: number[] | null = null;
  if (sb) {
    const { data, error } = await sb.from("audit_cache").select("data").eq("cache_key", key).maybeSingle();
    if (error) console.error("[ratelimit] read failed:", error.message);
    else hits = ((data?.data as { hits?: number[] } | undefined)?.hits ?? []).filter((t) => typeof t === "number");
  }
  if (hits === null) hits = memHits.get(key) ?? [];

  hits = hits.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (hits.length >= RATE_LIMIT_MAX) {
    const oldest = Math.min(...hits);
    return { allowed: false, remaining: 0, retryAfterSec: Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000)) };
  }

  hits.push(now);
  memHits.set(key, hits);
  if (sb) {
    const { error } = await sb
      .from("audit_cache")
      .upsert({ cache_key: key, kind: "ratelimit", data: { hits }, updated_at: new Date(now).toISOString() }, { onConflict: "cache_key" });
    if (error) console.error("[ratelimit] write failed:", error.message);
  }

  return { allowed: true, remaining: RATE_LIMIT_MAX - hits.length, retryAfterSec: 0 };
}

export function getClientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return headers.get("x-real-ip")?.trim() || "unknown";
}
