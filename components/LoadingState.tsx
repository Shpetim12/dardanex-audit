"use client";

import { useEffect, useState } from "react";
import { useI18n } from "./I18nProvider";

/** Seconds at which each step becomes active. */
const STEP_AT = [0, 4, 11, 20];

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
    <section aria-live="polite" aria-busy="true" className="card mx-auto max-w-xl animate-fade-up p-6 sm:p-8">
      <h2 className="mb-1 break-words text-lg font-semibold text-white">{f(t.loading.title, { host })}</h2>
      <p className="mb-6 text-sm text-zinc-400">{t.loading.note}</p>

      <div
        className="mb-6 h-2 overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
      >
        <div className="h-full rounded-full bg-brand transition-[width] duration-200 ease-linear" style={{ width: `${progress}%` }} />
      </div>

      <ol className="space-y-3">
        {t.loading.steps.map((step, i) => {
          const done = i < active;
          const current = i === active;
          return (
            <li key={step} className={`flex items-center gap-3 text-sm ${done || current ? "text-white" : "text-zinc-500"}`}>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center" aria-hidden="true">
                {done ? (
                  <svg viewBox="0 0 20 20" className="h-5 w-5 text-score-good" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : current ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand border-t-transparent" />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-zinc-600" />
                )}
              </span>
              {step}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
