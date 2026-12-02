"use client";

import { formatBytes } from "@/lib/format";
import { buildRecommendations } from "@/lib/recommendations";
import type { FullAudit, Strategy } from "@/lib/types";
import { useI18n } from "./I18nProvider";
import { FindingItem } from "./OpportunityItem";
import { StrategyTabs } from "./StrategyTabs";

interface Props {
  report: FullAudit;
  name: string;
  strategy: Strategy;
  onStrategy: (s: Strategy) => void;
}

const BAR_COLORS: Record<string, string> = {
  script: "#00D14A",
  image: "#38BDF8",
  stylesheet: "#A78BFA",
  font: "#F472B6",
  document: "#FFA53D",
  media: "#FF5A4E",
  other: "#71717A",
};

export function FullReport({ report, name, strategy, onStrategy }: Props) {
  const { t, f } = useI18n();
  const s = report[strategy];
  const recs = buildRecommendations(s.opportunities, s.diagnostics);
  const maxBytes = Math.max(1, ...s.resources.map((r) => r.bytes));

  return (
    <div className="space-y-6">
      <div className="card card-hover flex animate-fade-up flex-col gap-4 border-brand/30 p-6 sm:flex-row sm:items-center sm:justify-between" style={{ animationDelay: "0.00s" }}>
        <p className="font-semibold text-white">{f(t.report.unlocked, { name })}</p>
        <StrategyTabs value={strategy} onChange={onStrategy} />
      </div>

      {/* Recommendations */}
      <section className="card card-hover animate-fade-up p-6 sm:p-8" style={{ animationDelay: "0.10s" }}>
        <h3 className="text-xl font-bold text-white">{t.report.recsTitle}</h3>
        <p className="mb-5 mt-1 text-sm text-zinc-400">{t.report.recsSubtitle}</p>
        <ol className="grid gap-3 md:grid-cols-2">
          {recs.map((key, i) => (
            <li key={key} className="rounded-xl border border-brand/20 bg-brand/[0.06] p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-brand">#{i + 1}</span>
              <h4 className="mt-1 font-semibold text-white">{t.recs[key].title}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">{t.recs[key].body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* All opportunities */}
      <section className="card card-hover animate-fade-up p-6 sm:p-8" style={{ animationDelay: "0.20s" }}>
        <h3 className="mb-5 text-xl font-bold text-white">
          {t.report.allOpps} <span className="text-zinc-500">({s.opportunities.length})</span>
        </h3>
        {s.opportunities.length ? (
          <ol className="space-y-3">
            {s.opportunities.map((o, i) => (
              <FindingItem key={o.id} item={o} index={i} />
            ))}
          </ol>
        ) : (
          <p className="rounded-xl bg-score-good/10 p-4 text-sm text-score-good">{t.results.noOpps}</p>
        )}
      </section>

      {/* Diagnostics */}
      <section className="card card-hover animate-fade-up p-6 sm:p-8" style={{ animationDelay: "0.30s" }}>
        <h3 className="mb-5 text-xl font-bold text-white">
          {t.report.diagnostics} <span className="text-zinc-500">({s.diagnostics.length})</span>
        </h3>
        {s.diagnostics.length ? (
          <ul className="space-y-3">
            {s.diagnostics.map((d) => (
              <FindingItem key={d.id} item={d} />
            ))}
          </ul>
        ) : (
          <p className="rounded-xl bg-score-good/10 p-4 text-sm text-score-good">{t.report.noDiagnostics}</p>
        )}
      </section>

      {/* Resource breakdown */}
      <section className="card card-hover animate-fade-up p-6 sm:p-8" style={{ animationDelay: "0.40s" }}>
        <h3 className="mb-5 text-xl font-bold text-white">{t.report.resources}</h3>
        <dl className="mb-6 grid grid-cols-3 gap-3">
          {[
            [t.report.totalWeight, formatBytes(s.totalBytes)],
            [t.report.requests, String(s.totalRequests)],
            [t.report.thirdParty, formatBytes(s.thirdPartyBytes)],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-ink-900/60 p-4">
              <dt className="text-xs text-zinc-400">{k}</dt>
              <dd className="mt-1 text-lg font-bold tabular-nums text-white sm:text-2xl">{v}</dd>
            </div>
          ))}
        </dl>
        <ul className="space-y-3">
          {s.resources.map((r) => (
            <li key={r.type} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-3 text-sm sm:grid-cols-[8rem_1fr_9rem]">
              <span className="text-zinc-300">{t.report.types[r.type]}</span>
              <span className="h-3 overflow-hidden rounded-full bg-white/5" aria-hidden="true">
                <span
                  className="block h-full origin-left animate-splash-bar rounded-full"
                  style={{ width: `${Math.max(2, (r.bytes / maxBytes) * 100)}%`, backgroundColor: BAR_COLORS[r.type] }}
                />
              </span>
              <span className="text-right tabular-nums text-zinc-300">
                {formatBytes(r.bytes)} <span className="text-zinc-500">· {r.requests}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
