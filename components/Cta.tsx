"use client";

import Image from "next/image";
import { contactUrl } from "@/lib/config";
import { useI18n } from "./I18nProvider";

export function Cta({ auditedUrl }: { auditedUrl?: string }) {
  const { t } = useI18n();
  return (
    <section
      className="glow-border relative animate-fade-up overflow-hidden rounded-3xl bg-gradient-to-br from-ink-800 via-ink-800 to-brand-deep/60 p-8 text-center sm:p-12"
      style={{ animationDelay: "0.4s" }}
    >
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_70%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 animate-drift rounded-full bg-brand/25 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 animate-drift-slow rounded-full bg-brand-dark/25 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto mb-5 flex h-16 w-16 animate-float items-center justify-center">
        <span className="absolute inset-0 animate-pulse-ring rounded-full border border-brand/40" aria-hidden="true" />
        <Image src="/logo-dark.png" alt="" width={56} height={56} className="h-14 w-14 object-contain drop-shadow-[0_0_18px_rgba(0,209,74,0.45)]" />
      </div>

      <h2 className="relative text-2xl font-extrabold text-white sm:text-4xl">{t.cta.title}</h2>
      <p className="relative mx-auto mt-3 max-w-xl text-zinc-300">{t.cta.subtitle}</p>
      <a href={contactUrl(auditedUrl)} className="btn-primary group relative mt-8 inline-flex px-8 py-4 text-base">
        {t.cta.button}
        <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
          →
        </span>
      </a>
    </section>
  );
}
