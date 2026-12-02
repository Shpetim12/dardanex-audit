# Dardanex Speed Audit

Free website speed test with a lead gate, built for **dardanex-audit.dardanex.com**.
Next.js 14 (App Router) · TypeScript · Tailwind · Google PageSpeed Insights v5 · Supabase · (optional) SMTP / Resend email.

This is a standalone project. It is **not** part of the dardanex.com repository. It only shares the
existing Dardanex Supabase project, where it uses two new tables of its own.

---

## How it works

| Step | What happens |
| --- | --- |
| Landing | URL input, normalized client- and server-side (`example.com` → `https://example.com`). `?url=` pre-fills and auto-runs; `?lang=sq\|de` sets the language. |
| `POST /api/audit` | Server-side calls to PageSpeed (mobile + desktop **in parallel**, `category=performance`). Returns only the **free** subset: scores, Core Web Vitals and the top 3 opportunities. |
| Cache | The trimmed result is stored in `audit_cache` for **1 hour** per URL. Cache hits are instant and don't use quota. |
| Rate limit | **5 fresh audits per IP per hour** (stored in `audit_cache` as a SHA-256 hash of the IP, never the raw IP). Cached results don't count. |
| Lead gate | Blurred preview + form (name, email, phone?, company?, GDPR consent). |
| `POST /api/lead` | Validates with zod, inserts into `audit_leads` (scores are taken from the server cache, not from the browser), optionally emails you (SMTP or Resend), then returns the **full report**. The full report never reaches the browser before the form is submitted. |
| Spam protection | Lead form: hidden honeypot field, max 3 submissions per IP per hour, and the same email + website within 24 h only unlocks the report (no new row, no new email). Notification emails are capped at `NOTIFY_DAILY_LIMIT` per day. |
| CTA | "Book a free call" → `https://dardanex.com/contact?utm_source=speed-audit&utm_medium=cta&website=…` |

Secrets (`SUPABASE_SERVICE_ROLE_KEY`, `PAGESPEED_API_KEY`, `RESEND_API_KEY`) are only read in server
files that import `server-only`, so the build fails if they're ever imported into client code.

### Project layout

```
app/
  api/audit/route.ts    PageSpeed + cache + rate limit (maxDuration = 60)
  api/lead/route.ts     zod validation, insert lead, notify, return full report
  layout.tsx, page.tsx, globals.css
components/             UI (AuditApp is the main client flow)
lib/
  pagespeed.ts          PSI client + trimming of the Lighthouse result (server-only)
  store.ts              audit cache + rate limit (server-only)
  supabase.ts           service-role client (server-only)
  notify.ts             lead email via SMTP or Resend (server-only, skipped if not configured)
scripts/test-email.mjs  `npm run test:email`: checks SMTP and sends a test email
  i18n.ts               all UI strings: en (default), sq, de
  recommendations.ts    maps failed audits to Dardanex recommendations
  config.ts             dardanex.com / contact / privacy URLs
supabase/schema.sql     the SQL to run once in Supabase
```

---

## 1. One-time setup

### 1.1 Supabase tables

1. Open the **Dardanex** project in Supabase → **SQL Editor** → **New query**.
2. Paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.

It only creates `audit_leads` and `audit_cache` (with `IF NOT EXISTS`). It enables RLS with **no policies**
and revokes access for `anon`/`authenticated`, so the public website keys cannot read the leads. Existing
tables are not touched.

### 1.2 PageSpeed API key

Google Cloud Console → *APIs & Services* → enable **PageSpeed Insights API** → *Credentials* →
**Create API key**. Restrict it to the PageSpeed Insights API under *API restrictions*. Don't add an
HTTP-referrer restriction: the key is only used server-side.

### 1.3 Environment variables

```bash
cp .env.example .env.local
```

| Variable | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → `service_role` secret (server-only!) |
| `PAGESPEED_API_KEY` | from step 1.2 |
| `NOTIFY_EMAIL` | optional. Inbox for lead notifications (comma-separate several). Empty = no emails. |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | optional, **used first**. Your mailbox login, e.g. Spacemail: `mail.spacemail.com`, port `465`, full email address, mailbox password. Emails are sent *from* `SMTP_USER`. |
| `NOTIFY_DAILY_LIMIT` | optional. Max notification emails per 24 h (default 50). Leads are still saved above the limit. |
| `SMTP_FROM_NAME` | optional sender name (default "Dardanex Speed Audit"). |
| `RESEND_API_KEY` / `RESEND_FROM` | optional alternative to SMTP, used only if `SMTP_*` is empty. |

`.env.local` and every `.env*` file except `.env.example` are git-ignored.

---

## 2. Run locally

Requires Node 18.17+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Other scripts: `npm run build` (production build), `npm start` (serve the build), `npm run lint`, `npm run typecheck`.

## 3. Test the whole flow

1. **Audit:** enter `dardanex.com` and click **Run Free Audit**. The progress steps appear, and after about 10–30 s
   you see two gauges, the Core Web Vitals (switch between Mobile and Desktop) and the top 3 opportunities.
2. **Cache:** reload the page (the address bar now has `?url=https://dardanex.com`). It auto-runs and returns
   instantly with "Showing a cached result from …".
   In Supabase → Table Editor → `audit_cache` you'll see a row `audit:https://dardanex.com` and a row `rl:<hash>`.
3. **Lead form:** scroll to **Unlock your full report**. Submit it empty once to see the validation, then fill in name,
   email and consent and submit. The full report appears: recommendations, all opportunities, diagnostics and the
   page-weight breakdown.
4. **Check the lead:** Supabase → Table Editor → `audit_leads` shows the new row with `url`, `mobile_score`,
   `desktop_score` and `consent = true`. You can also run:
   ```sql
   select created_at, name, email, url, mobile_score, desktop_score, consent
   from audit_leads order by created_at desc limit 10;
   ```
5. **Email (optional):** run `npm run test:email` to check the SMTP login and receive a test email. After a real lead, you get a "New audit lead" email (Reply goes straight to the lead).
6. **Errors:**
   - `not a url` → invalid URL message (nothing is sent to the server).
   - `https://this-domain-does-not-exist-12345.com` → "couldn't load that website".
   - Run 6 *different* URLs within an hour → the 6th shows the rate-limit message. To reset it, delete your
     `rl:…` row from `audit_cache`.
7. **Languages:** use the EN / SQ / DE switcher in the header, or open `/?lang=de`.

---

## 4. Deploy to Vercel (manual)

1. **Push to GitHub**: create a new, separate repo (e.g. `dardanex-speed-audit`) and push this folder:
   ```bash
   git init && git add . && git commit -m "Dardanex Speed Audit"
   git branch -M main
   git remote add origin git@github.com:<you>/dardanex-speed-audit.git
   git push -u origin main
   ```
   Before committing, check that `git status` doesn't list `.env.local`.
2. **Import**: on vercel.com, click **Add New… → Project**, pick the repo. Framework preset: **Next.js** (auto-detected). Keep the
   default build settings.
3. **Environment variables**: under *Settings → Environment Variables*, add the same variables as in your
   `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `PAGESPEED_API_KEY`, and optionally
   `NOTIFY_EMAIL` + `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`) for **Production** (and Preview if you want).
4. **Deploy**: click **Deploy**, then test on the generated `*.vercel.app` URL using the steps in section 3.
5. **Function duration**: `/api/audit` sets `maxDuration = 60`, which is the Hobby plan maximum. On Pro you can
   raise it in `app/api/audit/route.ts` if very slow sites time out.
6. **Custom domain**: Vercel → Project → **Settings → Domains** → add `dardanex-audit.dardanex.com`.
7. **DNS**: at the DNS provider for dardanex.com, add:

   | Type | Name / Host | Value | TTL |
   | --- | --- | --- | --- |
   | CNAME | `dardanex-audit` | `cname.vercel-dns.com` | Auto / 3600 |

   (If dardanex.com's DNS is already managed by Vercel, the record is added automatically.)
   Wait until Vercel shows the domain as **Valid Configuration**. It issues the SSL certificate automatically.
8. **Link from the main site** (optional): e.g. `https://dardanex-audit.dardanex.com/?url=` in a CTA, or
   `https://dardanex-audit.dardanex.com/?lang=sq` for the Albanian version.

---

## Notes

- **Brand assets** in `/public` are copied from `dardanex-web/public`: `favicon.ico`, `favicon-16x16.png`,
  `favicon-32x32.png`, `apple-touch-icon.png` and `og-dardanex.jpg` (the social share image).
  `logo-dark.png` is the official logo with the navy "D" lightened for the dark background, at 192 px.
  If the logo changes on the main site, copy the new files over. The lead email loads `https://dardanex.com/logo.png`.
- **Privacy link:** the consent checkbox links to `https://dardanex.com/privacy` (`lib/config.ts`). Update it if the
  privacy page lives elsewhere.
- **Audit text language:** UI strings are translated. Titles and descriptions of individual Lighthouse findings come from
  Google in English.
- **Housekeeping:** `audit_cache` grows slowly (one row per URL and IP). `supabase/schema.sql` includes an optional
  cleanup query at the bottom.
