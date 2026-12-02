"use client";

import { contactUrl } from "@/lib/config";
import { useI18n } from "./I18nProvider";

export function Cta({ auditedUrl }: { auditedUrl?: string }) {
  const { t } = useI18n();
  return (
    <section className="relative animate-fade-up overflow-hidden rounded-3xl border border-brand/30 bg-gradient-to-br from-ink-800 via-ink-800 to-[#2a2405] p-8 text-center sm:p-12">
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-brand/20 blur-3xl" aria-hidden="true" />
      <h2 className="relative text-2xl font-extrabold text-white sm:text-3xl">{t.cta.title}</h2>
      <p className="relative mx-auto mt-3 max-w-xl text-zinc-300">{t.cta.subtitle}</p>
      <a href={contactUrl(auditedUrl)} className="btn-primary relative mt-7 inline-flex">
        {t.cta.button}
        <span aria-hidden="true">→</span>
      </a>
    </section>
  );
}
