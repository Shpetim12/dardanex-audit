"use client";

import { useEffect, useState } from "react";
import { BAND_COLOR, scoreBand } from "@/lib/format";

interface Props {
  score: number;
  label: string;
  size?: number;
  ariaLabel: string;
}

const DURATION = 1200;

export function Gauge({ score, label, size = 148, ariaLabel }: Props) {
  const [shown, setShown] = useState(0);
  const stroke = Math.round(size * 0.075);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = BAND_COLOR[scoreBand(score)];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(score);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / DURATION);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(score * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  return (
    <figure className="flex flex-col items-center gap-3" role="img" aria-label={ariaLabel}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-white/10" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - shown / 100)}
            style={{ filter: `drop-shadow(0 0 10px ${color}55)` }}
          />
        </svg>
        <span
          className="absolute inset-0 flex items-center justify-center text-4xl font-bold tabular-nums"
          style={{ color }}
          aria-hidden="true"
        >
          {shown}
        </span>
      </div>
      <figcaption className="text-sm font-semibold uppercase tracking-wider text-zinc-300">{label}</figcaption>
    </figure>
  );
}
