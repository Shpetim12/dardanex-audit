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
      <section className={`mx-auto max-w-3xl text-center ${phase === "idle" ? "pt-16 sm:pt-24" : "pt-10 sm:pt-14"}`}>
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
          {t.hero.eyebrow}
        </p>
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl">{t.hero.title}</h1>
        <p className="mx-auto mt-5 max-w-2xl text-base text-zinc-300 sm:text-lg">{t.hero.subtitle}</p>

        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void run(input);
          }}
          className="mx-auto mt-9 max-w-2xl"
        >
          <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-ink-800 p-2 shadow-2xl shadow-black/40 focus-within:border-brand/60 sm:flex-row">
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
              {t.hero.button}
            </button>
          </div>
          {inputError && (
            <p id="audit-url-error" role="alert" className="mt-3 text-sm text-score-poor">
              {t.errors.invalid_url}
            </p>
          )}
          <p className="mt-4 text-xs text-zinc-500">{t.hero.powered}</p>
        </form>
      </section>

      {/* Results area */}
      <div ref={resultsRef} className="mx-auto mt-14 max-w-5xl scroll-mt-24 space-y-6 pb-20">
        {phase === "loading" && <LoadingState host={displayHost(pendingUrl)} />}

        {phase === "error" && errorKey && (
          <div role="alert" className="card mx-auto max-w-xl animate-fade-up p-6 text-center sm:p-8">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-score-poor/15 text-score-poor" aria-hidden="true">
              !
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
