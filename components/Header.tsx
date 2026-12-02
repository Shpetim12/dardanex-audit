"use client";

import { SITE_URL } from "@/lib/config";
import { LOCALES, LOCALE_LABELS } from "@/lib/i18n";
import { useI18n } from "./I18nProvider";
import { Logo } from "./Logo";

export function Header() {
  const { t, locale, setLocale } = useI18n();

  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-ink-950/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href={SITE_URL} aria-label={t.header.back} className="rounded-md">
          <Logo />
        </a>

        <div className="flex items-center gap-3">
          <a href={SITE_URL} className="hidden text-sm text-zinc-300 transition hover:text-white sm:inline">
            ← {t.header.back}
          </a>
          <div role="group" aria-label={t.header.language} className="flex rounded-full border border-white/10 bg-ink-800 p-0.5">
            {LOCALES.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLocale(l)}
                aria-pressed={locale === l}
                title={LOCALE_LABELS[l].name}
                lang={l}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                  locale === l ? "bg-brand text-ink-950" : "text-zinc-300 hover:text-white"
                }`}
              >
                {LOCALE_LABELS[l].short}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
