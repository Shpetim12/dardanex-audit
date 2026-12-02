"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { displayHost, normalizeUrl } from "@/lib/url";
import type { ApiError, ApiErrorCode, FreeAudit, FullAudit, Strategy } from "@/lib/types";
import { Cta } from "./Cta";
import { FreeResults } from "./FreeResults";
import { FullReport } from "./FullReport";
import { useI18n } from "./I18nProvider";
import { LeadGate } from "./LeadGate";
import { LoadingState } from "./LoadingState";

type Phase = "idle" | "loading" | "done" | "error";
type ErrorKey = ApiErrorCode | "network";

const CLIENT_TIMEOUT_MS = 75_000;
const UNLOCK_KEY = (url: string) => `dardanex-audit-unlocked:${url}`;

export function AuditApp() {
  const { t } = useI18n();
  const params = useSearchParams();

  const [input, setInput] = useState("");
  const [inputError, setInputError] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [errorKey, setErrorKey] = useState<ErrorKey | null>(null);
  const [pendingUrl, setPendingUrl] = useState("");
  const [audit, setAudit] = useState<FreeAudit | null>(null);
  const [full, setFull] = useState<{ report: FullAudit; name: string } | null>(null);
  const [strategy, setStrategy] = useState<Strategy>("mobile");

  const abortRef = useRef<AbortController | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const autoRan = useRef(false);

  const run = useCallback(async (raw: string) => {
    const url = normalizeUrl(raw);
    if (!url) {
      setInputError(true);
      inputRef.current?.focus();
      return;
    }

    setInputError(false);
    setInput(url);
    setPendingUrl(url);
    setAudit(null);
    setFull(null);
    setErrorKey(null);
    setPhase("loading");

    // Keep the URL shareable: ?url=... re-runs (or hits the cache) on load.
    const qs = new URLSearchParams(window.location.search);
    qs.set("url", url);
    window.history.replaceState(null, "", `${window.location.pathname}?${qs.toString()}`);

    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const timer = setTimeout(() => ctrl.abort("timeout"), CLIENT_TIMEOUT_MS);

    requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));

    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
        signal: ctrl.signal,
      });
      const data = (await res.json().catch(() => null)) as (FreeAudit & Partial<ApiError>) | null;

      if (!res.ok || !data || data.error) {
        setErrorKey(data?.error ?? (res.status === 504 ? "timeout" : "server"));
        setPhase("error");
        return;
      }

      setAudit(data);
      setPhase("done");

      // Re-unlock if this browser already submitted the form for this exact report.
      try {
        const saved = sessionStorage.getItem(UNLOCK_KEY(data.url));
        if (saved) {
          const parsed = JSON.parse(saved) as { report: FullAudit; name: string };
          if (parsed.report?.fetchedAt === data.fetchedAt) setFull(parsed);
        }
      } catch {
        /* ignore */
      }
    } catch {
      if (ctrl.signal.aborted && ctrl.signal.reason !== "timeout") return; // superseded by a newer run
      setErrorKey(ctrl.signal.aborted ? "timeout" : "network");
      setPhase("error");
    } finally {
      clearTimeout(timer);
    }
  }, []);

  // Prefill + auto-run from ?url=
  useEffect(() => {
    if (autoRan.current) return;
    const q = params.get("url");
    if (q) {
      autoRan.current = true;
      setInput(q);
      void run(q);
    }
  }, [params, run]);

  function handleUnlock(report: FullAudit, name: string) {
    const value = { report, name };
    setFull(value);
    try {
      sessionStorage.setItem(UNLOCK_KEY(report.url), JSON.stringify(value));
    } catch {
      /* quota / private mode */
    }
  }

  function reset() {
    abortRef.current?.abort();
    setPhase("idle");
    setAudit(null);
    setFull(null);
    setInput("");
    window.history.replaceState(null, "", window.location.pathname);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => inputRef.current?.focus(), 300);
  }

  return (
    <>
      {/* Hero */}
      <section
        className={`mx-auto max-w-3xl text-center transition-[padding] duration-500 ${phase === "idle" ? "pt-16 sm:pt-24" : "pt-10 sm:pt-14"}`}
      >
        <p
          className="mb-5 inline-flex animate-fade-up items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-brand"
          style={{ animationDelay: "calc(var(--intro) + 0s)" }}
        >
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
          </span>
          {t.hero.eyebrow}
        </p>
        <h1
          className="text-gradient animate-fade-up pb-1 text-4xl font-extrabold tracking-tight sm:text-6xl"
          style={{ animationDelay: "calc(var(--intro) + 0.08s)" }}
        >
          {t.hero.title}
        </h1>
        <p
          className="mx-auto mt-5 max-w-2xl animate-fade-up text-base text-zinc-300 sm:text-lg"
          style={{ animationDelay: "calc(var(--intro) + 0.16s)" }}
        >
          {t.hero.subtitle}
        </p>

        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void run(input);
          }}
          className="mx-auto mt-9 max-w-2xl animate-fade-up"
          style={{ animationDelay: "calc(var(--intro) + 0.24s)" }}
        >
          <div className="glow-border flex flex-col gap-3 rounded-2xl bg-ink-800/95 p-2 shadow-2xl shadow-brand/10 transition focus-within:shadow-brand/25 sm:flex-row">
            <label htmlFor="audit-url" className="sr-only">
              {t.hero.label}
            </label>
            <input
              ref={inputRef}
              id="audit-url"
              type="url"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              spellCheck={false}
              placeholder={t.hero.placeholder}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (inputError) setInputError(false);
              }}
              aria-invalid={inputError}
              aria-describedby={inputError ? "audit-url-error" : undefined}
              className="min-w-0 flex-1 bg-transparent px-4 py-3 text-lg text-white placeholder:text-zinc-500 focus:outline-none"
            />
            <button type="submit" className="btn-primary px-7 py-3.5 text-base" disabled={phase === "loading"}>
              {phase === "loading" ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink-950 border-t-transparent" aria-hidden="true" />
              ) : (
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                  <path d="M11.3 1.05a.75.75 0 0 1 .43.86L10.4 7.5h5.35a.75.75 0 0 1 .56 1.25l-7.5 8.5a.75.75 0 0 1-1.29-.66L8.85 11H3.5a.75.75 0 0 1-.56-1.25l7.5-8.5a.75.75 0 0 1 .86-.2Z" />
                </svg>
              )}
              {t.hero.button}
            </button>
          </div>
          {inputError && (
            <p id="audit-url-error" role="alert" className="mt-3 text-sm text-score-poor">
              {t.errors.invalid_url}
            </p>
          )}
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {t.hero.features.map((feature) => (
              <li
                key={feature}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-xs font-medium text-zinc-300"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5 text-brand" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z"
                    clipRule="evenodd"
                  />
                </svg>
                {feature}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-zinc-500">{t.hero.powered}</p>
        </form>
      </section>

      {/* Results area */}
      <div ref={resultsRef} className="mx-auto mt-14 max-w-5xl scroll-mt-24 space-y-6 pb-20">
        {phase === "loading" && <LoadingState host={displayHost(pendingUrl)} />}

        {phase === "error" && errorKey && (
          <div role="alert" className="card mx-auto max-w-xl animate-fade-up p-6 text-center sm:p-8">
            <div className="mx-auto mb-4 flex h-14 w-14 animate-pop-in items-center justify-center rounded-full bg-score-poor/15 text-score-poor" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="h-7 w-7">
                <path d="M12 8v5M12 16.5v.01" />
                <circle cx="12" cy="12" r="9.5" />
              </svg>
            </div>
            <p className="text-zinc-200">{t.errors[errorKey]}</p>
            {errorKey !== "rate_limited" && (
              <button type="button" className="btn-primary mt-6" onClick={() => void run(pendingUrl || input)}>
                {t.errors.retry}
              </button>
            )}
          </div>
        )}

        {phase === "done" && audit && (
          <>
            <FreeResults audit={audit} strategy={strategy} onStrategy={setStrategy} onReset={reset} />
            {full ? (
              <FullReport report={full.report} name={full.name} strategy={strategy} onStrategy={setStrategy} />
            ) : (
              <LeadGate audit={audit} onUnlock={handleUnlock} />
            )}
            <Cta auditedUrl={audit.url} />
          </>
        )}

        {phase === "idle" && <Cta />}
      </div>
    </>
  );
}
