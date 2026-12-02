"use client";

import { useId, useState } from "react";
import { PRIVACY_URL } from "@/lib/config";
import type { ApiError, FreeAudit, FullAudit } from "@/lib/types";
import { useI18n } from "./I18nProvider";

interface Props {
  audit: FreeAudit;
  onUnlock: (report: FullAudit, name: string) => void;
}

type FieldErrors = Partial<Record<"name" | "email" | "phone" | "consent", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\d\s./-]{5,40}$/;

export function LeadGate({ audit, onUnlock }: Props) {
  const { t, f, locale } = useI18n();
  const id = useId();
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", consent: false, website: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => {
    setForm((s) => ({ ...s, [k]: v }));
    if (k in errors) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  function validate(): FieldErrors {
    const e: FieldErrors = {};
    if (form.name.trim().length < 2) e.name = t.gate.errName;
    if (!EMAIL_RE.test(form.email.trim())) e.email = t.gate.errEmail;
    if (form.phone.trim() && !PHONE_RE.test(form.phone.trim())) e.phone = t.gate.errPhone;
    if (!form.consent) e.consent = t.gate.errConsent;
    return e;
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setSubmitError(null);
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`${id}-${Object.keys(e)[0]}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone || undefined,
          company: form.company || undefined,
          url: audit.url,
          consent: form.consent,
          locale,
          website: form.website || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({ error: "server" }))) as { ok?: boolean; report?: FullAudit } & Partial<ApiError>;
      if (!res.ok || !data.report) {
        const code = data.error ?? "server";
        setSubmitError(code === "rate_limited" ? t.gate.errRateLimited : (t.errors[code] ?? t.errors.server));
        return;
      }
      onUnlock(data.report, form.name.trim().split(/\s+/)[0]);
    } catch {
      setSubmitError(t.errors.network);
    } finally {
      setSubmitting(false);
    }
  }

  const bullets = [
    f(t.gate.bullets[0], { count: audit.locked.opportunities }),
    f(t.gate.bullets[1], { count: audit.locked.diagnostics }),
    t.gate.bullets[2],
    t.gate.bullets[3],
  ];

  return (
    <section className="card animate-fade-up overflow-hidden" style={{ animationDelay: "0.3s" }} aria-labelledby={`${id}-title`}>
      <div className="grid lg:grid-cols-[1fr_1.05fr]">
        {/* Blurred preview */}
        <div className="relative min-h-[260px] overflow-hidden border-b border-white/5 bg-ink-900/60 p-6 lg:border-b-0 lg:border-r sm:p-8">
          <div aria-hidden="true" className="pointer-events-none select-none blur-[6px]">
            <p className="mb-4 text-lg font-bold text-white">{t.gate.previewTitle}</p>
            <div className="space-y-3">
              {[78, 64, 88, 55, 70].map((w, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
                  <span className="h-5 w-5 rounded-full bg-score-average/70" />
                  <span className="h-3 rounded bg-white/30" style={{ width: `${w}%` }} />
                  <span className="ml-auto h-4 w-12 rounded-full bg-score-poor/50" />
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-2">
              {[90, 60, 40, 25].map((w, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="h-3 w-16 rounded bg-white/20" />
                  <span className="h-3 rounded bg-brand/60" style={{ width: `${w}%` }} />
                </div>
              ))}
            </div>
          </div>
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-ink-800/10 via-ink-800/50 to-ink-800/90 p-6">
            <ul className="w-full max-w-sm space-y-2.5 rounded-2xl border border-white/10 bg-ink-950/85 p-5 shadow-2xl">
              {bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-sm text-zinc-200">
                  <svg viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0 text-brand" fill="currentColor" aria-hidden="true">
                    <path
                      fillRule="evenodd"
                      d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={submit} noValidate className="p-6 sm:p-8">
          <div className="mb-1 flex items-center gap-2 text-brand">
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M10 1a4.5 4.5 0 0 0-4.5 4.5V8H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm2.5 7V5.5a2.5 2.5 0 0 0-5 0V8h5Z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <h3 id={`${id}-title`} className="text-xl font-bold text-white">
            {t.gate.title}
          </h3>
          <p className="mb-6 mt-1 text-sm text-zinc-400">{t.gate.subtitle}</p>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id={`${id}-name`} label={t.gate.name} error={errors.name} className="sm:col-span-2">
              <input
                id={`${id}-name`}
                className="input"
                autoComplete="name"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? `${id}-name-err` : undefined}
                maxLength={120}
                required
              />
            </Field>
            <Field id={`${id}-email`} label={t.gate.email} error={errors.email} className="sm:col-span-2">
              <input
                id={`${id}-email`}
                type="email"
                inputMode="email"
                className="input"
                autoComplete="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? `${id}-email-err` : undefined}
                maxLength={254}
                required
              />
            </Field>
            <Field id={`${id}-phone`} label={t.gate.phone} optional={t.gate.optional} error={errors.phone}>
              <input
                id={`${id}-phone`}
                type="tel"
                inputMode="tel"
                className="input"
                autoComplete="tel"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? `${id}-phone-err` : undefined}
                maxLength={40}
              />
            </Field>
            <Field id={`${id}-company`} label={t.gate.company} optional={t.gate.optional}>
              <input
                id={`${id}-company`}
                className="input"
                autoComplete="organization"
                value={form.company}
                onChange={(e) => set("company", e.target.value)}
                maxLength={160}
              />
            </Field>
          </div>

          {/* Honeypot (hidden from humans and screen readers) */}
          <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
            <label htmlFor={`${id}-website`}>Website</label>
            <input
              id={`${id}-website`}
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(e) => set("website", e.target.value)}
            />
          </div>

          <div className="mt-5">
            <label htmlFor={`${id}-consent`} className="flex cursor-pointer items-start gap-3 text-sm text-zinc-300">
              <input
                id={`${id}-consent`}
                type="checkbox"
                checked={form.consent}
                onChange={(e) => set("consent", e.target.checked)}
                aria-invalid={!!errors.consent}
                aria-describedby={errors.consent ? `${id}-consent-err` : undefined}
                className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-white/20 bg-ink-900 accent-[#00D14A]"
              />
              <span>
                {t.gate.consent}{" "}
                <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer" className="text-brand underline underline-offset-2 hover:text-brand-hover">
                  {t.gate.privacy}
                </a>
              </span>
            </label>
            {errors.consent && (
              <p id={`${id}-consent-err`} className="mt-1.5 text-sm text-score-poor">
                {errors.consent}
              </p>
            )}
          </div>

          {submitError && (
            <p role="alert" className="mt-5 rounded-xl border border-score-poor/30 bg-score-poor/10 p-3 text-sm text-red-200">
              {submitError}
            </p>
          )}

          <button type="submit" disabled={submitting} className="btn-primary mt-6 w-full">
            {submitting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink-950 border-t-transparent" aria-hidden="true" />}
            {submitting ? t.gate.submitting : t.gate.submit}
          </button>
          <p className="mt-3 text-center text-xs text-zinc-500">{t.gate.secure}</p>
        </form>
      </div>
    </section>
  );
}

function Field({
  id,
  label,
  optional,
  error,
  className = "",
  children,
}: {
  id: string;
  label: string;
  optional?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-zinc-200">
        {label} {optional && <span className="font-normal text-zinc-500">({optional})</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-1.5 text-sm text-score-poor">
          {error}
        </p>
      )}
    </div>
  );
}
