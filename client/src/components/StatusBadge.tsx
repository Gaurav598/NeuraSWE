import type { RunStatus, IndexStatus } from "../types";

const STYLES: Record<string, { badge: string; dot: string; pulse?: boolean }> = {
  QUEUED: {
    badge:
      "border-slate-300/80 bg-slate-100 text-slate-700 dark:border-slate-600/50 dark:bg-slate-500/10 dark:text-slate-300",
    dot: "bg-slate-400 dark:bg-slate-400",
  },
  RUNNING: {
    badge:
      "border-indigo-300/80 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-200",
    dot: "bg-indigo-500 dark:bg-indigo-400",
    pulse: true,
  },
  SOLVED: {
    badge:
      "border-emerald-300/80 bg-emerald-50 text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300",
    dot: "bg-emerald-500 dark:bg-emerald-400",
  },
  FAILED: {
    badge:
      "border-rose-300/80 bg-rose-50 text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300",
    dot: "bg-rose-500 dark:bg-rose-400",
  },
  TIMEOUT: {
    badge:
      "border-amber-300/80 bg-amber-50 text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300",
    dot: "bg-amber-500 dark:bg-amber-400",
  },
  PENDING: {
    badge:
      "border-slate-300/80 bg-slate-100 text-slate-700 dark:border-slate-600/50 dark:bg-slate-500/10 dark:text-slate-300",
    dot: "bg-slate-400",
  },
  INDEXING: {
    badge:
      "border-indigo-300/80 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-200",
    dot: "bg-indigo-500 dark:bg-indigo-400",
    pulse: true,
  },
  READY: {
    badge:
      "border-emerald-300/80 bg-emerald-50 text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300",
    dot: "bg-emerald-500 dark:bg-emerald-400",
  },
};

export function StatusBadge({ status }: { status: RunStatus | IndexStatus }) {
  const style = STYLES[status] || STYLES.QUEUED;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${style.badge}`}
    >
      <span className="relative flex h-1.5 w-1.5">
        {style.pulse && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${style.dot}`}
          />
        )}
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${style.dot}`} />
      </span>
      {status}
    </span>
  );
}
