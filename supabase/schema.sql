-- =====================================================================
-- Dardanex Speed Audit — schema
-- Run this once in the Supabase SQL Editor of the Dardanex project.
--
-- Safe for the live dardanex.com database:
--   * Only CREATES two new tables (audit_leads, audit_cache) + their indexes.
--   * Uses IF NOT EXISTS everywhere, so re-running it is harmless.
--   * Does NOT alter, drop or touch any existing table.
--
-- Access model:
--   * RLS is enabled with NO policies, so the anon/authenticated keys
--     (used by the public website) can neither read nor write these tables.
--   * Only the service_role key, used server-side by this app's API routes,
--     can access them (service_role bypasses RLS).
-- =====================================================================

-- gen_random_uuid() is built into Postgres 13+ (Supabase default).

-- ---------------------------------------------------------------------
-- Leads captured by the "Full Report" form
-- ---------------------------------------------------------------------
create table if not exists public.audit_leads (
  id            uuid        primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  name          text        not null check (char_length(name) between 1 and 120),
  email         text        not null check (char_length(email) between 3 and 254),
  phone         text                 check (phone is null or char_length(phone) <= 40),
  company       text                 check (company is null or char_length(company) <= 160),
  url           text        not null check (char_length(url) <= 2048),
  mobile_score  smallint             check (mobile_score is null or mobile_score between 0 and 100),
  desktop_score smallint             check (desktop_score is null or desktop_score between 0 and 100),
  consent       boolean     not null default false
);

create index if not exists audit_leads_created_at_idx on public.audit_leads (created_at desc);
create index if not exists audit_leads_email_idx      on public.audit_leads (lower(email));

alter table public.audit_leads enable row level security;

comment on table public.audit_leads is
  'Dardanex Speed Audit (dardanex-audit.dardanex.com) leads. Server-side access only (service_role).';

-- ---------------------------------------------------------------------
-- Key/value cache used by the audit API
--   kind = 'audit'     -> cache_key 'audit:<normalized url>', data = trimmed PageSpeed result (1h TTL)
--   kind = 'ratelimit' -> cache_key 'rl:<sha256 of IP>',      data = { "hits": [epoch ms, ...] }
-- IPs are stored only as SHA-256 hashes, never in plain text.
-- ---------------------------------------------------------------------
create table if not exists public.audit_cache (
  cache_key   text        primary key check (char_length(cache_key) <= 2100),
  kind        text        not null default 'audit' check (kind in ('audit', 'ratelimit')),
  data        jsonb       not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists audit_cache_kind_updated_idx on public.audit_cache (kind, updated_at desc);

alter table public.audit_cache enable row level security;

comment on table public.audit_cache is
  'Dardanex Speed Audit cache + rate-limit counters. Server-side access only (service_role).';

-- Belt and braces: make sure the public API roles have no table privileges
-- on the new tables (RLS without policies already blocks them).
revoke all on table public.audit_leads from anon, authenticated;
revoke all on table public.audit_cache from anon, authenticated;

-- ---------------------------------------------------------------------
-- OPTIONAL housekeeping (not required). Run manually now and then to delete
-- cache rows older than 7 days. Leads are never deleted by this.
--
--   delete from public.audit_cache where updated_at < now() - interval '7 days';
-- ---------------------------------------------------------------------
