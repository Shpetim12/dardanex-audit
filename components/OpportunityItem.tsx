"use client";

import { formatBytes, formatMs } from "@/lib/format";
import type { Diagnostic, Opportunity } from "@/lib/types";
import { useI18n } from "./I18nProvider";

function isOpportunity(x: Opportunity | Diagnostic): x is Opportunity {
  return "savingsMs" in x;
}

export function FindingItem({ item, index }: { item: Opportunity | Diagnostic; index?: number }) {
  const { t } = useI18n();
  const severe = (item.score ?? 1) < 0.5;

  let savings: string | null = null;
  if (isOpportunity(item)) {
    if (item.savingsMs > 0) savings = formatMs(item.savingsMs);
    else if (item.savingsBytes > 0) savings = formatBytes(item.savingsBytes);
  }

  return (
    <li className="rounded-xl border border-white/5 bg-ink-900/60 transition duration-300 hover:border-brand/25">
      <details className="group">
        <summary className="flex cursor-pointer list-none items-start gap-3 p-4 [&::-webkit-details-marker]:hidden">
          {index !== undefined ? (
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand/15 text-xs font-bold text-brand">
              {index + 1}
            </span>
          ) : (
            <span
              className={`mt-1.5 h-2.5 w-2.5 shrink-0 ${severe ? "rotate-45 bg-score-poor" : "rounded-full bg-score-average"}`}
              aria-hidden="true"
            />
          )}
          <span className="min-w-0 flex-1">
            <span className="block font-medium text-white">{item.title}</span>
            {item.displayValue && !savings && <span className="mt-0.5 block text-sm text-zinc-400">{item.displayValue}</span>}
          </span>
          {savings && (
            <span className="shrink-0 rounded-full bg-score-poor/10 px-2.5 py-1 text-xs font-semibold text-score-poor">
              <span className="sr-only">{t.results.savings}: </span>−{savings}
            </span>
          )}
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            className="mt-1 h-4 w-4 shrink-0 text-zinc-500 transition group-open:rotate-180"
            aria-hidden="true"
          >
            <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z" />
          </svg>
        </summary>
        {item.description && <p className="px-4 pb-4 pl-[3.25rem] text-sm leading-relaxed text-zinc-400">{item.description}</p>}
      </details>
    </li>
  );
}
