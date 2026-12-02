"use client";

import { displayHost } from "@/lib/url";
import type { FreeAudit, Metric, Strategy } from "@/lib/types";
import { Gauge } from "./Gauge";
import { useI18n } from "./I18nProvider";
import { FindingItem } from "./OpportunityItem";
import { StrategyTabs } from "./StrategyTabs";

interface Props {
  audit: FreeAudit;
  strategy: Strategy;
  onStrategy: (s: Strategy) => void;
  onReset: () => void;
}

export function FreeResults({ audit, strategy, onStrategy, onReset }: Props) {
  const { t, f, locale } = useI18n();
  const current = audit[strategy];
  const usesTbt = current.metrics.some((m) => m.id === "tbt");

  const time = new Date(audit.fetchedAt).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="space-y-6">
      {/* Scores */}
      <section className="card animate-fade-up p-6 sm:p-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm text-zinc-400">{t.results.title}</p>
            <h2 className="break-all text-2xl font-bold text-white">{displayHost(audit.finalUrl || audit.url)}</h2>
            {audit.cached && <p className="mt-1 text-xs text-zinc-500">{f(t.results.cached, { time })}</p>}
          </div>
          <button type="button" onClick={onReset} className="btn-ghost shrink-0 self-start">
            {t.results.newAudit}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 min-[420px]:grid-cols-2">
          {(["mobile", "desktop"] as const).map((s) => (
            <Gauge
              key={s}
              score={audit[s].score}
              label={`${s === "mobile" ? t.results.mobile : t.results.desktop}`}
              ariaLabel={`${t.results.performance} ${s === "mobile" ? t.results.mobile : t.results.desktop}: ${audit[s].score} / 100`}
            />
          ))}
        </div>

        <ul className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-zinc-400">
          <li className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rotate-45 bg-score-poor" aria-hidden="true" />
            {t.results.legendPoor}
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 bg-score-average" aria-hidden="true" />
            {t.results.legendAverage}
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-score-good" aria-hidden="true" />
            {t.results.legendGood}
          </li>
        </ul>
      </section>

      {/* Core Web Vitals */}
      <section className="card animate-fade-up p-6 sm:p-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="text-xl font-bold text-white">{t.results.cwvTitle}</h3>
            <p className="mt-1 text-sm text-zinc-400">{t.results.cwvSubtitle}</p>
          </div>
          <StrategyTabs value={strategy} onChange={onStrategy} />
        </div>

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {current.metrics.map((m) => (
            <MetricCard key={m.id} metric={m} />
          ))}
        </ul>
        {usesTbt && <p className="mt-4 text-xs text-zinc-500">{t.results.tbtNote}</p>}
      </section>

      {/* Top opportunities */}
      <section className="card animate-fade-up p-6 sm:p-8">
        <h3 className="text-xl font-bold text-white">{t.results.oppTitle}</h3>
        <p className="mb-5 mt-1 text-sm text-zinc-400">{t.results.oppSubtitle}</p>
        {current.topOpportunities.length ? (
          <ol className="space-y-3">
            {current.topOpportunities.map((o, i) => (
              <FindingItem key={o.id} item={o} index={i} />
            ))}
          </ol>
        ) : (
          <p className="rounded-xl bg-score-good/10 p-4 text-sm text-score-good">{t.results.noOpps}</p>
        )}
      </section>
    </div>
  );
}

function MetricCard({ metric }: { metric: Metric }) {
  const { t } = useI18n();
  const info = t.metrics[metric.id];
  return (
    <li className="rounded-xl border border-white/5 bg-ink-900/60 p-4">
      <div className="mb-2 flex items-start justify-between gap-2">
        <span className="text-sm font-medium text-zinc-300">{info.name}</span>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
            metric.pass ? "bg-score-good/15 text-score-good" : "bg-score-poor/15 text-score-poor"
          }`}
        >
          {metric.pass ? t.results.pass : t.results.fail}
        </span>
      </div>
      <div className={`text-3xl font-bold tabular-nums ${metric.pass ? "text-white" : "text-score-poor"}`}>{metric.display}</div>
      <p className="mt-2 text-xs leading-relaxed text-zinc-400">{info.hint}</p>
      <span className="mt-2 inline-block text-[11px] uppercase tracking-wider text-zinc-500">
        {metric.source === "field" ? t.results.field : t.results.lab}
      </span>
    </li>
  );
}
