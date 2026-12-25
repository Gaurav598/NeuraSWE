import type { ReactNode } from "react";
import { SpotlightCard } from "./SpotlightCard";

export type StatsTone = "indigo" | "emerald" | "amber" | "rose" | "slate";

const TONE_STYLES: Record<StatsTone, { icon: string; bar: string }> = {
  indigo: {
    icon: "border-sky-500/25 bg-sky-500/10 text-sky-600 dark:border-sky-400/25 dark:bg-sky-500/15 dark:text-sky-300",
    bar: "bg-gradient-to-r from-sky-500 to-cyan-400",
  },
  emerald: {
    icon: "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-300",
    bar: "bg-gradient-to-r from-emerald-500 to-teal-400",
  },
  amber: {
    icon: "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-300",
    bar: "bg-gradient-to-r from-amber-500 to-orange-400",
  },
  rose: {
    icon: "border-rose-500/25 bg-rose-500/10 text-rose-600 dark:border-rose-400/25 dark:bg-rose-500/15 dark:text-rose-300",
    bar: "bg-gradient-to-r from-rose-500 to-pink-400",
  },
  slate: {
    icon: "border-line bg-surface2/80 text-fg2",
    bar: "bg-gradient-to-r from-sky-400/80 to-emerald-400/80",
  },
};

export function StatsCard({
  label,
  value,
  sub,
  icon,
  tone = "indigo",
  featured = false,
  progressPct,
  delayMs = 0,
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  icon?: ReactNode;
  tone?: StatsTone;
  featured?: boolean;
  progressPct?: number;
  delayMs?: number;
}) {
  const style = TONE_STYLES[tone];

  return (
    <SpotlightCard
      className="surface-card-hover stagger-in flex flex-col justify-between p-5"
      style={{ ["--stagger-delay" as any]: `${delayMs}ms` }}
    >
      {featured && (
        <div className={`pointer-events-none absolute inset-x-0 top-0 h-[2.5px] ${style.bar}`} />
      )}
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
          {label}
        </span>
        {icon && (
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 ${style.icon}`}
          >
            {icon}
          </span>
        )}
      </div>

      <div className="mt-4 font-display text-[34px] font-bold leading-none tracking-[-0.03em] text-fg tabular-nums">
        {value}
      </div>

      <div className="mt-3.5 space-y-2">
        {typeof progressPct === "number" && (
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface2">
            <div
              className={`h-full rounded-full transition-all duration-700 ease-out ${style.bar}`}
              style={{ width: `${Math.max(0, Math.min(100, progressPct))}%` }}
            />
          </div>
        )}
        {sub && <div className="text-xs text-muted">{sub}</div>}
      </div>
    </SpotlightCard>
  );
}
