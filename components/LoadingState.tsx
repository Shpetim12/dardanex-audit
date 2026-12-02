"use client";

import { useEffect, useState } from "react";
import { useI18n } from "./I18nProvider";

/** Seconds at which each step becomes active. */
const STEP_AT = [0, 4, 11, 20];

/* Speedometer geometry: a 240° arc from -120° to +120°. */
const CX = 100;
const CY = 100;
const R = 78;
const polar = (deg: number, r = R) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [CX + r * Math.cos(rad), CY + r * Math.sin(rad)] as const;
};
const arc = (from: number, to: number, r = R) => {
  const [x1, y1] = polar(from, r);
  const [x2, y2] = polar(to, r);
  return `M ${x1} ${y1} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2}`;
};
const TICKS = Array.from({ length: 13 }, (_, i) => -120 + i * 20);

function Speedometer() {
  return (
    <svg viewBox="0 0 200 170" className="h-auto w-full max-w-[260px]" aria-hidden="true">
      <defs>
        <linearGradient id="speed-grad" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#FF5A4E" />
          <stop offset="45%" stopColor="#FFA53D" />
          <stop offset="100%" stopColor="#00D14A" />
        </linearGradient>
        <filter id="speed-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      {/* track + coloured arc (with soft glow) */}
      <path d={arc(-120, 120)} stroke="rgba(255,255,255,0.07)" strokeWidth="14" fill="none" strokeLinecap="round" />
      <path d={arc(-120, 120)} stroke="url(#speed-grad)" strokeWidth="14" fill="none" strokeLinecap="round" opacity="0.35" filter="url(#speed-glow)" />
      <path d={arc(-120, 120)} stroke="url(#speed-grad)" strokeWidth="6" fill="none" strokeLinecap="round" />

      {/* ticks */}
      {TICKS.map((d, i) => {
        const [x1, y1] = polar(d, R - 14);
        const [x2, y2] = polar(d, R - (i % 3 === 0 ? 24 : 19));
        return <line key={d} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,0.35)" strokeWidth={i % 3 === 0 ? 2 : 1} strokeLinecap="round" />;
      })}

      {/* needle */}
      <g className="origin-[100px_100px] animate-needle">
        <path d="M 100 34 L 104 100 L 96 100 Z" fill="#fff" />
        <path d="M 100 34 L 104 100 L 96 100 Z" fill="#00D14A" opacity="0.5" filter="url(#speed-glow)" />
      </g>
      <circle cx="100" cy="100" r="11" fill="#0F1512" stroke="#00D14A" strokeWidth="3" />
      <circle cx="100" cy="100" r="3.5" fill="#00D14A" />
    </svg>
  );
}

export function LoadingState({ host }: { host: string }) {
  const { t, f } = useI18n();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => setElapsed((Date.now() - start) / 1000), 200);
    return () => clearInterval(id);
  }, []);

  // Asymptotic progress: fast at first, never hits 100% until the result arrives.
  const progress = Math.min(96, 96 * (1 - Math.exp(-elapsed / 11)));
  const active = STEP_AT.reduce((acc, at, i) => (elapsed >= at ? i : acc), 0);

  return (
    <section aria-live="polite" aria-busy="true" className="card relative mx-auto max-w-3xl animate-fade-up overflow-hidden p-6 sm:p-10">
      <div className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[28rem] -translate-x-1/2 rounded-full bg-brand/15 blur-3xl" aria-hidden="true" />

      <div className="relative grid items-center gap-8 md:grid-cols-[1fr_1.1fr]">
        {/* Left: gauge + scanned "browser" */}
        <div className="flex flex-col items-center gap-5">
          <Speedometer />

          <div className="w-full max-w-[280px] overflow-hidden rounded-xl border border-white/10 bg-ink-900/80" aria-hidden="true">
            <div className="flex items-center gap-1.5 border-b border-white/5 px-3 py-2">
              <span className="h-2 w-2 rounded-full bg-score-poor/70" />
              <span className="h-2 w-2 rounded-full bg-score-average/70" />
              <span className="h-2 w-2 rounded-full bg-score-good/70" />
              <span className="ml-2 truncate rounded bg-white/5 px-2 py-0.5 text-[10px] text-zinc-400">{host}</span>
            </div>
            <div className="relative h-20 space-y-2 p-3">
              <div className="h-2.5 w-2/3 rounded bg-white/10" />
              <div className="h-2 w-full rounded bg-white/[0.06]" />
              <div className="h-2 w-5/6 rounded bg-white/[0.06]" />
              <div className="flex gap-2">
                <div className="h-5 w-1/3 rounded bg-white/[0.06]" />
                <div className="h-5 w-1/3 rounded bg-white/[0.06]" />
              </div>
              <div className="absolute inset-x-0 top-0 h-8 animate-scan bg-gradient-to-b from-transparent via-brand/25 to-transparent" />
            </div>
          </div>
        </div>

        {/* Right: text, progress, steps */}
        <div>
          <h2 className="break-words text-xl font-bold text-white sm:text-2xl">{f(t.loading.title, { host })}</h2>
          <p className="mb-6 mt-1.5 text-sm text-zinc-400">{t.loading.note}</p>

          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-zinc-400">
            <span>{t.loading.steps[active]}</span>
            <span className="tabular-nums text-brand">{Math.round(progress)}%</span>
          </div>
          <div
            className="relative mb-7 h-2.5 overflow-hidden rounded-full bg-white/[0.07]"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
          >
            <div
              className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-brand-dark to-brand shadow-[0_0_16px_rgba(0,209,74,0.6)] transition-[width] duration-200 ease-linear"
              style={{ width: `${progress}%` }}
            >
              <span className="absolute inset-y-0 left-0 w-1/2 animate-shimmer bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            </div>
          </div>

          <ol className="space-y-3.5">
            {t.loading.steps.map((step, i) => {
              const done = i < active;
              const current = i === active;
              return (
                <li
                  key={step}
                  className={`flex items-center gap-3 text-sm transition-colors duration-500 ${
                    done ? "text-zinc-300" : current ? "font-semibold text-white" : "text-zinc-600"
                  }`}
                >
                  <span
                    className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-500 ${
                      done ? "border-brand/40 bg-brand/15" : current ? "border-brand/60 bg-brand/10" : "border-white/10"
                    }`}
                    aria-hidden="true"
                  >
                    {done ? (
                      <svg viewBox="0 0 20 20" className="h-4 w-4 animate-pop-in text-brand" fill="currentColor">
                        <path
                          fillRule="evenodd"
                          d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z"
                          clipRule="evenodd"
                        />
                      </svg>
                    ) : current ? (
                      <>
                        <span className="absolute inset-0 animate-pulse-ring rounded-full border border-brand/60" />
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand border-t-transparent" />
                      </>
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
                    )}
                  </span>
                  {step}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
