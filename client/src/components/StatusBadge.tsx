import type { RunStatus, IndexStatus } from "../types";

const STYLES: Record<string, { badge: string; dot: string; pulse?: boolean }> = {
  QUEUED: {
    badge: "border-slate-500/35 bg-slate-500/10 text-slate-300",
    dot: "bg-slate-400",
  },
  RUNNING: {
    badge: "border-blue-500/40 bg-blue-500/15 text-blue-200",
    dot: "bg-blue-400",
    pulse: true,
  },
  SOLVED: {
    badge: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
    dot: "bg-emerald-400",
  },
  FAILED: {
    badge: "border-rose-500/35 bg-rose-500/15 text-rose-300",
    dot: "bg-rose-400",
  },
  TIMEOUT: {
    badge: "border-amber-500/35 bg-amber-500/15 text-amber-300",
    dot: "bg-amber-400",
  },
  PENDING: {
    badge: "border-slate-500/35 bg-slate-500/10 text-slate-300",
    dot: "bg-slate-400",
  },
  INDEXING: {
    badge: "border-blue-500/40 bg-blue-500/15 text-blue-200",
    dot: "bg-blue-400",
    pulse: true,
  },
  READY: {
    badge: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
    dot: "bg-emerald-400",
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
