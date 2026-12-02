import { NextResponse } from "next/server";
import { AuditError, runAudit, toFreeAudit } from "@/lib/pagespeed";
import { consumeRateLimit, getCachedAudit, getClientIp, hashIp, setCachedAudit } from "@/lib/store";
import { normalizeUrl } from "@/lib/url";
import type { ApiError, ApiErrorCode, FullAudit } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const STATUS: Record<ApiErrorCode, number> = {
  invalid_url: 400,
  invalid_input: 400,
  unreachable: 422,
  quota: 503,
  rate_limited: 429,
  timeout: 504,
  not_found: 404,
  server: 500,
};

function fail(code: ApiErrorCode, headers?: Record<string, string>) {
  return NextResponse.json<ApiError>({ error: code }, { status: STATUS[code], headers });
}

/** De-duplicates simultaneous audits of the same URL within one instance. */
const inflight = new Map<string, Promise<FullAudit>>();

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("invalid_input");
  }

  const rawUrl = typeof (body as { url?: unknown })?.url === "string" ? (body as { url: string }).url : "";
  const url = normalizeUrl(rawUrl);
  if (!url) return fail("invalid_url");

  try {
    // 1. Cache hit — free, doesn't count toward the rate limit.
    const cached = await getCachedAudit(url);
    if (cached) return NextResponse.json(toFreeAudit(cached, true));

    // 2. Rate limit only fresh PageSpeed runs (they're what costs quota).
    const rl = await consumeRateLimit(hashIp(getClientIp(req.headers)));
    if (!rl.allowed) return fail("rate_limited", { "Retry-After": String(rl.retryAfterSec) });

    // 3. Run (or join an already-running) audit.
    let job = inflight.get(url);
    if (!job) {
      job = runAudit(url).finally(() => inflight.delete(url));
      inflight.set(url, job);
    }
    const full = await job;
    await setCachedAudit(url, full);

    return NextResponse.json(toFreeAudit(full, false), {
      headers: { "X-RateLimit-Remaining": String(rl.remaining) },
    });
  } catch (err) {
    if (err instanceof AuditError) {
      if (err.code === "server" || err.code === "quota") console.error("[audit]", url, err.message);
      return fail(err.code);
    }
    console.error("[audit] unexpected error", url, err);
    return fail("server");
  }
}
