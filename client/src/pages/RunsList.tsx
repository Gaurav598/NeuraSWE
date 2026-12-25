import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, GitPullRequest, Inbox, Search, Square, Trash2, X } from "lucide-react";
import { deleteFailedRuns, deleteRun, stopActiveRuns, stopRun, useRuns } from "../api/client";
import { useConfirm } from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import { StatusBadge } from "../components/StatusBadge";
import { formatRunDuration, useNow } from "../hooks/useElapsed";
import { useLiveRunsSummary } from "../socket/useSocket";
import type { RunStatus } from "../types";

const STATUS_TABS: { value: RunStatus | ""; label: string }[] = [
  { value: "", label: "All" },
  { value: "RUNNING", label: "Running" },
  { value: "QUEUED", label: "Queued" },
  { value: "SOLVED", label: "Solved" },
  { value: "FAILED", label: "Failed" },
  { value: "TIMEOUT", label: "Timeout" },
];

export function RunsList() {
  const [status, setStatus] = useState<string>("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const toast = useToast();
  const { data, isLoading } = useRuns({ status: status || undefined, page });

  const refreshRuns = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["runs"] });
    queryClient.invalidateQueries({ queryKey: ["stats"] });
  }, [queryClient]);

  const hasActiveRuns = Boolean(
    data?.items.some((r) => r.status === "QUEUED" || r.status === "RUNNING")
  );
  const livePatches = useLiveRunsSummary(hasActiveRuns, refreshRuns);
  const nowMs = useNow(hasActiveRuns);

  const visibleItems = useMemo(() => {
    const items = data?.items ?? [];
    const needle = query.trim().toLowerCase();
    if (!needle) return items;
    return items.filter(
      (r) =>
        (r.issue_title || "").toLowerCase().includes(needle) ||
        (r.model || "").toLowerCase().includes(needle) ||
        String(r.issue_number).includes(needle) ||
        (r.external_issue_key || "").toLowerCase().includes(needle)
    );
  }, [data?.items, query]);

  const stopOne = useMutation({
    mutationFn: stopRun,
    onSuccess: () => {
      setActionError(null);
      toast.info("Run stopped.");
      refreshRuns();
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.detail || "Unable to stop run.";
      setActionError(msg);
      toast.error(msg);
    },
  });
  const stopAll = useMutation({
    mutationFn: stopActiveRuns,
    onSuccess: (stopped: unknown[]) => {
      setActionError(null);
      const count = Array.isArray(stopped) ? stopped.length : 0;
      toast.info(
        count > 0
          ? `Stopped ${count} active ${count === 1 ? "run" : "runs"}.`
          : "No active runs to stop."
      );
      refreshRuns();
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.detail || "Unable to stop active runs.";
      setActionError(msg);
      toast.error(msg);
    },
  });
  const deleteOne = useMutation({
    mutationFn: deleteRun,
    onSuccess: () => {
      setActionError(null);
      toast.success("Run deleted.");
      refreshRuns();
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.detail || "Unable to delete run.";
      setActionError(msg);
      toast.error(msg);
    },
  });
  const deleteFailed = useMutation({
    mutationFn: deleteFailedRuns,
    onSuccess: (res: { deleted?: number }) => {
      setActionError(null);
      const count = res?.deleted ?? 0;
      toast.success(
        count > 0
          ? `Deleted ${count} failed/timed-out ${count === 1 ? "run" : "runs"}.`
          : "No failed or timed-out runs to delete."
      );
      refreshRuns();
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.detail || "Unable to delete failed runs.";
      setActionError(msg);
      toast.error(msg);
    },
  });

  return (
    <div className="space-y-6">
      <div className="stagger-in flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-[-0.03em] text-fg sm:text-[28px]">
              Agent <span className="text-brand-gradient">Runs</span>
            </h1>
            {data && (
              <span className="rounded-full border border-line bg-surface2/80 px-2.5 py-0.5 font-mono text-xs font-semibold text-fg2 tabular-nums">
                {data.total}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted">
            Autonomous agent runs, serving models, live timing, and pull request outcomes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={stopAll.isPending}
            onClick={async () => {
              const ok = await confirm({
                title: "Stop all active runs?",
                description:
                  "Every queued and running agent job will be cancelled immediately. In-progress changes won't be submitted.",
                confirmLabel: "Stop active runs",
                cancelLabel: "Keep running",
                tone: "warning",
              });
              if (!ok) return;
              setActionError(null);
              stopAll.mutate();
            }}
            className="btn-danger"
          >
            <Square className="h-3.5 w-3.5" />
            {stopAll.isPending ? "Stopping…" : "Stop active"}
          </button>
          <button
            type="button"
            disabled={deleteFailed.isPending}
            onClick={async () => {
              const ok = await confirm({
                title: "Delete failed runs?",
                description:
                  "All failed and timed-out runs along with their reasoning traces will be permanently removed.",
                confirmLabel: "Delete failed runs",
                tone: "danger",
              });
              if (!ok) return;
              setActionError(null);
              deleteFailed.mutate();
            }}
            className="btn-secondary"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {deleteFailed.isPending ? "Deleting…" : "Delete failed"}
          </button>
        </div>
      </div>

      {/* Segmented status filter bar + quick filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter runs by status"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-line bg-surface p-1 shadow-[0_1px_1px_rgba(0,0,0,0.02)]"
        >
          {STATUS_TABS.map((tab) => {
            const active = status === tab.value;
            return (
              <button
                key={tab.label}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setStatus(tab.value);
                  setPage(1);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "bg-surface2 text-fg shadow-sm ring-1 ring-line"
                    : "text-muted hover:text-fg"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative flex w-full items-center sm:w-64">
          <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-subtle" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter issue, model, #…"
            className="input-dark w-full py-1.5 pl-8 pr-7 text-xs"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear filter"
              className="absolute right-2 rounded p-0.5 text-muted hover:text-fg"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {actionError && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300" />
          <span>{actionError}</span>
        </div>
      )}

      <div className="surface-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-[820px] w-full text-sm">
            <thead className="border-b border-line bg-code/70 text-left text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">
              <tr>
                <th className="px-5 py-3">Issue</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Steps</th>
                <th className="px-5 py-3">Duration</th>
                <th className="px-5 py-3">PR</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {isLoading &&
                [0, 1, 2, 3].map((row) => (
                  <tr key={row}>
                    <td colSpan={6} className="px-5 py-4">
                      <div className="skeleton-shimmer h-5 w-full rounded-lg" />
                    </td>
                  </tr>
                ))}

              {visibleItems.map((r, idx) => {
                const live = livePatches[r.id];
                const displayStatus = (live?.status || r.status) as RunStatus;
                const isLive = displayStatus === "QUEUED" || displayStatus === "RUNNING";
                const displaySteps = Math.max(r.total_steps, live?.step ?? 0);
                const displayDuration = formatRunDuration(
                  r.duration_ms,
                  r.created_at,
                  isLive,
                  nowMs
                );
                const keyLabel =
                  r.source === "jira" && r.external_issue_key
                    ? r.external_issue_key
                    : `#${r.issue_number}`;

                return (
                  <tr
                    key={r.id}
                    style={{ ["--stagger-delay" as any]: `${idx * 35}ms` }}
                    className="stagger-in transition hover:bg-surface2/55"
                  >
                    <td className="max-w-[440px] px-5 py-3.5">
                      <Link
                        to={`/runs/${r.id}`}
                        className="group flex items-start gap-2"
                        title={`${keyLabel} · ${r.issue_title}`}
                      >
                        <span className="mt-0.5 shrink-0 rounded-md border border-line bg-code px-1.5 py-0.5 font-mono text-[11px] font-semibold text-muted">
                          {keyLabel}
                        </span>
                        <span className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-fg transition group-hover:text-accentFg">
                          {r.issue_title || "Untitled issue"}
                        </span>
                      </Link>
                      <div className="mt-1.5 flex items-center gap-2 font-mono text-[11px] text-muted">
                        <span className="truncate">{r.model || "No model recorded"}</span>
                        <span className="text-subtle">·</span>
                        <span className="uppercase">{r.source === "jira" ? "Jira" : "GitHub"}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 align-middle">
                      <StatusBadge status={displayStatus} />
                    </td>
                    <td className="px-5 py-3.5 align-middle font-mono text-xs font-semibold text-fg2 tabular-nums">
                      {displaySteps}
                    </td>
                    <td className="px-5 py-3.5 align-middle font-mono text-xs text-muted tabular-nums">
                      {isLive ? (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-blue-600 dark:text-blue-300">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-500 dark:bg-blue-400" />
                          {displayDuration}
                        </span>
                      ) : (
                        displayDuration
                      )}
                    </td>
                    <td className="px-5 py-3.5 align-middle">
                      {r.pr_url ? (
                        <a
                          href={r.pr_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                        >
                          <GitPullRequest className="h-3 w-3" /> #{r.pr_number}
                        </a>
                      ) : (
                        <span className="text-subtle">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right align-middle">
                      {isLive ? (
                        <button
                          type="button"
                          disabled={stopOne.isPending}
                          onClick={async () => {
                            const ok = await confirm({
                              title: "Stop this run?",
                              description:
                                "The agent loop and sandbox for this issue will be stopped immediately.",
                              target: `${keyLabel} · ${r.issue_title || "Untitled issue"}`,
                              confirmLabel: "Stop run",
                              cancelLabel: "Keep running",
                              tone: "warning",
                            });
                            if (!ok) return;
                            setActionError(null);
                            stopOne.mutate(r.id);
                          }}
                          className="btn-danger px-2.5 py-1 text-[11px]"
                        >
                          Stop
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={deleteOne.isPending}
                          onClick={async () => {
                            const ok = await confirm({
                              title: "Delete this run?",
                              description:
                                "This run and its full reasoning trace will be permanently removed.",
                              target: `${keyLabel} · ${r.issue_title || "Untitled issue"}`,
                              confirmLabel: "Delete run",
                              tone: "danger",
                            });
                            if (!ok) return;
                            setActionError(null);
                            deleteOne.mutate(r.id);
                          }}
                          className="btn-secondary px-2.5 py-1 text-[11px] hover:border-rose-500/40 hover:text-rose-700 dark:hover:text-rose-200"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}

              {data && visibleItems.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Inbox className="h-5 w-5 text-subtle" />
                      <p className="text-sm font-medium text-fg2">No matching runs</p>
                      <p className="text-xs text-muted">
                        {query
                          ? `No runs on this page match "${query}".`
                          : status
                            ? `No runs currently match status ${status}.`
                            : "Trigger a run from Issues or Repositories to see it here."}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {data && data.total > data.page_size && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="btn-secondary"
          >
            Prev
          </button>
          <span className="font-mono text-xs text-muted tabular-nums">
            Page {data.page} of {Math.ceil(data.total / data.page_size)}
          </span>
          <button
            type="button"
            disabled={page >= Math.ceil(data.total / data.page_size)}
            onClick={() => setPage((p) => p + 1)}
            className="btn-secondary"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
