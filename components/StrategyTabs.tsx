"use client";

import type { Strategy } from "@/lib/types";
import { useI18n } from "./I18nProvider";

export function StrategyTabs({ value, onChange }: { value: Strategy; onChange: (s: Strategy) => void }) {
  const { t } = useI18n();
  const opts: Strategy[] = ["mobile", "desktop"];
  return (
    <div role="tablist" className="inline-flex rounded-full border border-white/10 bg-ink-900 p-1">
      {opts.map((s) => (
        <button
          key={s}
          role="tab"
          type="button"
          aria-selected={value === s}
          onClick={() => onChange(s)}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
            value === s ? "bg-brand text-ink-950 shadow-[0_0_20px_-4px_rgba(0,209,74,0.6)]" : "text-zinc-300 hover:text-white"
          }`}
        >
          {s === "mobile" ? t.results.mobile : t.results.desktop}
        </button>
      ))}
    </div>
  );
}
