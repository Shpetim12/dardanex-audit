"use client";

import { CONTACT_URL, PRIVACY_URL } from "@/lib/config";
import { useI18n } from "./I18nProvider";

export function Footer() {
  const { t, f } = useI18n();
  return (
    <footer className="border-t border-white/5">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-zinc-400 sm:flex-row sm:px-6">
        <p>{f(t.footer.rights, { year: new Date().getFullYear() })}</p>
        <nav className="flex gap-5">
          <a href={PRIVACY_URL} className="hover:text-white">
            {t.footer.privacy}
          </a>
          <a href={CONTACT_URL} className="hover:text-white">
            {t.footer.contact}
          </a>
        </nav>
      </div>
    </footer>
  );
}
