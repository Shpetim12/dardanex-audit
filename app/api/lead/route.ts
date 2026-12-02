import { NextResponse } from "next/server";
import { z } from "zod";
import { consumeRateLimit, getCachedAudit, getClientIp, hashIp } from "@/lib/store";
import { getSupabaseAdmin } from "@/lib/supabase";
import { sendLeadNotification } from "@/lib/notify";
import { normalizeUrl } from "@/lib/url";
import type { ApiError } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null));

const LeadSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(254),
  phone: optionalText(40).refine((v) => v === null || /^[+()\d\s./-]{5,40}$/.test(v), "invalid phone"),
  company: optionalText(160),
  url: z.string().min(1).max(2048),
  consent: z.literal(true),
  locale: z.enum(["en", "sq", "de"]).optional(),
  /** Honeypot: real users never fill this hidden field. */
  website: z.string().max(0).optional(),
});

/** Max lead submissions per IP per hour. */
const LEADS_PER_IP_PER_HOUR = 3;
/** Same email + same website within this window counts as one lead (no new row, no new email). */
const DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000;

function fail(error: ApiError["error"], status: number, message?: string) {
  return NextResponse.json<ApiError>({ error, message }, { status });
}

export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return fail("invalid_input", 400);
  }

  const parsed = LeadSchema.safeParse(json);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((i) => i.path.join(".")).join(",");
    return fail("invalid_input", 400, fields);
  }
  const lead = parsed.data;

  const url = normalizeUrl(lead.url);
  if (!url) return fail("invalid_url", 400);

  // Check the database first so a missing key isn't misreported as an expired report.
  const sb = getSupabaseAdmin();
  if (!sb) {
    console.error(
      "[lead] Cannot save lead: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing in the environment.",
    );
    return fail("server", 500);
  }

  // The full report the user is unlocking. Scores come from our own cache, not from the client.
  const audit = await getCachedAudit(url, Infinity);
  if (!audit) return fail("not_found", 404);

  // 1. Duplicate: the same person unlocking the same site again just gets the report.
  const since = new Date(Date.now() - DUPLICATE_WINDOW_MS).toISOString();
  const { data: existing, error: dupError } = await sb
    .from("audit_leads")
    .select("id")
    .eq("email", lead.email)
    .eq("url", url)
    .gte("created_at", since)
    .limit(1);
  if (dupError) console.error("[lead] duplicate check failed:", dupError.message);
  if (existing?.length) {
    console.log("[lead] duplicate within 24h: report unlocked, no new row or email");
    return NextResponse.json({ ok: true, report: audit });
  }

  // 2. Per-IP limit against bots / form spam.
  const rl = await consumeRateLimit(hashIp(getClientIp(req.headers)), {
    scope: "lead",
    max: LEADS_PER_IP_PER_HOUR,
  });
  if (!rl.allowed) return fail("rate_limited", 429);

  const { error } = await sb.from("audit_leads").insert({
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    company: lead.company,
    url,
    mobile_score: audit.mobile.score,
    desktop_score: audit.desktop.score,
    consent: lead.consent,
  });

  if (error) {
    console.error("[lead] insert failed:", error.message);
    return fail("server", 500);
  }

  // Optional, never blocks or breaks the response.
  await sendLeadNotification({
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    company: lead.company,
    url,
    mobileScore: audit.mobile.score,
    desktopScore: audit.desktop.score,
    locale: lead.locale ?? "en",
  });

  return NextResponse.json({ ok: true, report: audit });
}
