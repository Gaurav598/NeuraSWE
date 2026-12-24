import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, GitPullRequest, Square, Trash2 } from "lucide-react";
import { deleteFailedRuns, deleteRun, stopActiveRuns, stopRun, useRuns } from "../api/client";
import { useConfirm } from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import { StatusBadge } from "../components/StatusBadge";
import { formatRunDuration, useNow } from "../hooks/useElapsed";
import { useLiveRunsSummary } from "../socket/useSocket";
import type { RunStatus } from "../types";

const STATUSES: (RunStatus | "")[] = ["", "QUEUED", "RUNNING", "SOLVED", "FAILED", "TIMEOUT"];

export function RunsList() {
  const [status, setStatus] = useState<string>("");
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
      toast.info(count > 0 ? `Stopped ${count} active ${count === 1 ? "run" : "runs"}.` : "No active runs to stop.");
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
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-50">Runs</h1>
            {data && (
              <span className="rounded-full border border-line bg-panel2 px-2.5 py-0.5 text-xs font-medium text-slate-400 tabular-nums">
                {data.total}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Latest agent attempts, serving models, and pull request results.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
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
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="input-dark py-2 text-xs font-medium"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s || "All statuses"}
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionError && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-300" />
          <span>{actionError}</span>
        </div>
      )}

      <div className="surface-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-[820px] w-full text-sm">
            <thead className="border-b border-line/80 bg-ink/40 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Issue</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Steps</th>
                <th className="px-5 py-3.5">Duration</th>
                <th className="px-5 py-3.5">PR</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {isLoading && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    Loading runs…
                  </td>
                </tr>
              )}
              {data?.items.map((r) => {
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
                  <tr key={r.id} className="transition hover:bg-panel2/60">
                    <td className="max-w-[380px] px-5 py-3.5">
                      <Link
                        to={`/runs/${r.id}`}
                        className="block truncate font-medium text-slate-100 transition hover:text-blue-300"
                        title={`${keyLabel} · ${r.issue_title}`}
                      >
                        <span className="mr-1.5 font-mono text-xs text-slate-400">{keyLabel}</span>
                        {r.issue_title || "Untitled issue"}
                      </Link>
                      <div className="mt-0.5 truncate font-mono text-[11px] text-slate-500">
                        {r.model || "No model recorded"}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={displayStatus} />
                    </td>
                    <td className="px-5 py-3.5 text-slate-300 tabular-nums">{displaySteps}</td>
                    <td className="px-5 py-3.5 text-slate-400 tabular-nums">
                      {isLive ? (
                        <span className="inline-flex items-center gap-1.5 text-blue-300">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-400" />
                          {displayDuration}
                        </span>
                      ) : (
                        displayDuration
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {r.pr_url ? (
                        <a
                          href={r.pr_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
                        >
                          <GitPullRequest className="h-3 w-3" /> #{r.pr_number}
                        </a>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {isLive ? (
                        <button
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
                          className="btn-secondary px-2.5 py-1 text-[11px] hover:border-rose-500/40 hover:text-rose-200"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {data && data.items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    No runs found.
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
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="btn-secondary"
          >
            Prev
          </button>
          <span className="text-xs text-slate-500 tabular-nums">
            Page {data.page} of {Math.ceil(data.total / data.page_size)}
          </span>
          <button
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
