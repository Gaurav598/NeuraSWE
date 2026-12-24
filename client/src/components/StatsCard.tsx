import type { ReactNode } from "react";

export type StatsTone = "indigo" | "emerald" | "amber" | "rose" | "slate";

const TONE_STYLES: Record<StatsTone, { icon: string; bar: string }> = {
  indigo: {
    icon: "border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-300",
    bar: "bg-indigo-500",
  },
  emerald: {
    icon: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-300",
    bar: "bg-emerald-500",
  },
  amber: {
    icon: "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-300",
    bar: "bg-amber-500",
  },
  rose: {
    icon: "border-rose-500/20 bg-rose-500/10 text-rose-600 dark:border-rose-400/25 dark:bg-rose-500/15 dark:text-rose-300",
    bar: "bg-rose-500",
  },
  slate: {
    icon: "border-line bg-surface2 text-fg2",
    bar: "bg-slate-400 dark:bg-slate-500",
  },
};

export function StatsCard({
  label,
  value,
  sub,
  icon,
  tone = "indigo",
  featured = false,
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  icon?: ReactNode;
  tone?: StatsTone;
  featured?: boolean;
}) {
  const style = TONE_STYLES[tone];

  return (
    <div className="surface-card surface-card-hover relative overflow-hidden p-5">
      {featured && (
        <div className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] ${style.bar}`} />
      )}
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
          {label}
        </span>
        {icon && (
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${style.icon}`}
          >
            {icon}
          </span>
        )}
      </div>
      <div className="mt-3 text-3xl font-semibold tracking-tight text-fg tabular-nums">
        {value}
      </div>
      {sub && <div className="mt-1.5 text-xs text-muted">{sub}</div>}
    </div>
  );
}
