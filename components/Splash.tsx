/**
 * Branded intro shown on the first page load of a browser session.
 * Pure CSS (no JS needed to hide it), so it can never get stuck; it fades out after ~1s.
 * Skipped on repeat loads in the same session and for users who prefer reduced motion.
 */
export const SPLASH_SCRIPT = `try{if(sessionStorage.getItem("dx-splash")||matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("no-splash")}else{sessionStorage.setItem("dx-splash","1")}}catch(e){}`;

export function Splash() {
  return (
    <div
      id="splash"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] flex animate-splash-out flex-col items-center justify-center bg-ink-950"
    >
      <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/20 blur-[90px]" />

      <div className="relative flex h-32 w-32 items-center justify-center">
        <span className="absolute inset-0 animate-pulse-ring rounded-full border-2 border-brand/50" />
        <svg viewBox="0 0 128 128" className="absolute inset-0 animate-spin-slow" style={{ animationDuration: "1.6s" }}>
          <circle cx="64" cy="64" r="60" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
          <circle cx="64" cy="64" r="60" fill="none" stroke="#00D14A" strokeWidth="3" strokeLinecap="round" strokeDasharray="90 290" />
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-dark.png" alt="" width={72} height={72} className="relative h-[72px] w-[72px] animate-pop-in" />
      </div>

      <p className="relative mt-6 animate-fade-up text-2xl font-extrabold tracking-wide text-white" style={{ animationDelay: "0.15s" }}>
        Dardan<span className="text-brand">ex</span>
      </p>

      <div className="relative mt-5 h-1 w-40 overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-full origin-left animate-splash-bar rounded-full bg-gradient-to-r from-brand-dark to-brand" />
      </div>
    </div>
  );
}
