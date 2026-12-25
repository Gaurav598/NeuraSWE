import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  Cpu,
  ExternalLink,
  FileCode2,
  FlaskConical,
  Footprints,
  GitBranch,
  GitPullRequest,
  Radio,
  Square,
  Trash2,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteRun, stopRun, useRun } from "../api/client";
import { useConfirm } from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import { formatRunDuration, useNow } from "../hooks/useElapsed";
import { useLiveRun } from "../socket/useSocket";
import { StatusBadge } from "../components/StatusBadge";
import { ReasoningTimeline } from "../components/timeline/ReasoningTimeline";
import { FileTree } from "../components/code/FileTree";
import { DiffViewer } from "../components/code/DiffViewer";
import { AgentActivity } from "../components/AgentActivity";

export function RunDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [actionError, setActionError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const toast = useToast();
  const { events, connected, liveStatus, completed } = useLiveRun(id);
  const [pollLive, setPollLive] = useState(false);
  const { data: run, isLoading, refetch } = useRun(id, pollLive);

  const rawDisplayStatus = completed?.status || liveStatus || run?.status;
  const isCurrentlyLive = rawDisplayStatus === "RUNNING" || rawDisplayStatus === "QUEUED";

  useEffect(() => {
    setPollLive(isCurrentlyLive);
  }, [isCurrentlyLive]);

  const nowMs = useNow(isCurrentlyLive);

  const stop = useMutation({
    mutationFn: stopRun,
    onSuccess: () => {
      setActionError(null);
      toast.info("Run stopped.");
      queryClient.invalidateQueries({ queryKey: ["runs"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      queryClient.invalidateQueries({ queryKey: ["run", id] });
      refetch();
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.detail || "Unable to stop run.";
      setActionError(msg);
      toast.error(msg);
    },
  });

  const deleteCurrent = useMutation({
    mutationFn: deleteRun,
    onSuccess: () => {
      setActionError(null);
      toast.success("Run deleted.");
      queryClient.invalidateQueries({ queryKey: ["runs"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      navigate("/runs");
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.detail || "Unable to delete run.";
      setActionError(msg);
      toast.error(msg);
    },
  });

  const observeCount = events.filter((e) => e.type === "observe").length;
  useEffect(() => {
    if (observeCount > 0 || liveStatus || completed) refetch();
  }, [observeCount, liveStatus, completed, refetch]);

  if (isLoading || !run) {
    return (
      <div className="space-y-5">
        <div className="skeleton-shimmer h-5 w-28 rounded" />
        <div className="surface-card skeleton-shimmer h-44" />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(340px,0.95fr)]">
          <div className="surface-card skeleton-shimmer h-72" />
          <div className="surface-card skeleton-shimmer h-72" />
        </div>
      </div>
    );
  }

  const touchedFiles = Array.from(
    new Set(
      run.steps
        .filter((s) => s.tool_name === "edit_file" || s.tool_name === "create_file")
        .map((s) => (s.tool_args as any)?.path)
        .filter(Boolean)
    )
  );

  const lastDiffStep = [...run.steps].reverse().find((s) => s.tool_name === "git_diff");
  const diff = lastDiffStep?.observation || "";
  const displayStatus = (completed?.status || liveStatus || run.status) as typeof run.status;
  const isLive = displayStatus === "RUNNING" || displayStatus === "QUEUED";
  const maxLiveStep = events.reduce(
    (max, e) => (typeof e.step === "number" && e.step > max ? e.step : max),
    0
  );
  const visibleStepCount = Math.max(run.total_steps, run.steps.length, maxLiveStep);
  const displayDuration = formatRunDuration(run.duration_ms, run.created_at, isLive, nowMs);
  const issueLabel =
    run.source === "jira" && run.external_issue_key
      ? run.external_issue_key
      : `Issue #${run.issue_number}`;

  const statusBarClass =
    displayStatus === "SOLVED"
      ? "bg-emerald-500"
      : displayStatus === "FAILED"
        ? "bg-rose-500"
        : displayStatus === "TIMEOUT"
          ? "bg-amber-500"
          : "bg-blue-500";

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/runs"
          className="inline-flex items-center gap-2 text-xs font-medium text-muted transition hover:text-fg"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to runs
        </Link>
        {isLive && (
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-700 dark:text-blue-200">
            <Radio
              className={`h-3.5 w-3.5 ${connected ? "text-emerald-500 dark:text-emerald-400" : "text-muted"}`}
            />
            {connected ? "Live stream connected" : "Connecting stream…"}
          </span>
        )}
      </div>

      {actionError && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Flagship Hero Card with unified hairline-divided telemetry bar */}
      <div className="surface-card relative overflow-hidden">
        <div className={`h-[3px] w-full ${statusBarClass}`} />
        <div className="p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={displayStatus} />
                <span className="rounded-md border border-line bg-surface2 px-2 py-0.5 font-mono text-[11px] font-semibold text-fg2">
                  {issueLabel}
                </span>
                <span className="rounded-md border border-line bg-code px-2 py-0.5 font-mono text-[10.5px] font-medium uppercase tracking-wide text-muted">
                  {run.source === "jira" ? "Jira" : "GitHub"}
                </span>
              </div>
              <h1 className="break-words text-xl font-bold tracking-[-0.025em] text-fg sm:text-2xl">
                {run.issue_title}
              </h1>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {run.external_issue_url && (
                <a
                  href={run.external_issue_url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Source
                </a>
              )}
              {run.pr_url && (
                <a
                  href={run.pr_url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-success"
                >
                  <GitPullRequest className="h-3.5 w-3.5" /> View PR #{run.pr_number}
                </a>
              )}
              {isLive ? (
                <button
                  type="button"
                  disabled={!id || stop.isPending}
                  onClick={async () => {
                    if (!id) return;
                    const ok = await confirm({
                      title: "Stop this run?",
                      description:
                        "The agent loop and sandbox for this issue will be stopped immediately.",
                      target: `${issueLabel} · ${run.issue_title}`,
                      confirmLabel: "Stop run",
                      cancelLabel: "Keep running",
                      tone: "warning",
                    });
                    if (!ok) return;
                    setActionError(null);
                    stop.mutate(id);
                  }}
                  className="btn-danger"
                >
                  <Square className="h-3.5 w-3.5" />
                  {stop.isPending ? "Stopping…" : "Stop run"}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!id || deleteCurrent.isPending}
                  onClick={async () => {
                    if (!id) return;
                    const ok = await confirm({
                      title: "Delete this run?",
                      description:
                        "This run and its full reasoning trace will be permanently removed.",
                      target: `${issueLabel} · ${run.issue_title}`,
                      confirmLabel: "Delete run",
                      tone: "danger",
                    });
                    if (!ok) return;
                    setActionError(null);
                    deleteCurrent.mutate(id);
                  }}
                  className="btn-secondary hover:border-rose-500/40 hover:text-rose-700 dark:hover:text-rose-200"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {deleteCurrent.isPending ? "Deleting…" : "Delete"}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Hairline-divided 5-column telemetry bar */}
        <div className="grid grid-cols-2 divide-y divide-line border-t border-line bg-code/55 sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-y-0">
          <TelemetryCell
            icon={<Cpu className="h-3.5 w-3.5" />}
            label="Model"
            value={run.model || "—"}
            mono
          />
          <TelemetryCell
            icon={<Footprints className="h-3.5 w-3.5" />}
            label="Steps"
            value={String(visibleStepCount)}
            mono
          />
          <TelemetryCell
            icon={<Clock className="h-3.5 w-3.5" />}
            label="Duration"
            value={displayDuration}
            live={isLive}
            mono
          />
          <TelemetryCell
            icon={<FlaskConical className="h-3.5 w-3.5" />}
            label="Baseline tests"
            value={formatTests(run.baseline_tests)}
            tone={testTone(run.baseline_tests)}
            mono
          />
          <TelemetryCell
            icon={<FlaskConical className="h-3.5 w-3.5" />}
            label="Final tests"
            value={formatTests(run.final_tests)}
            tone={testTone(run.final_tests)}
            mono
          />
        </div>
      </div>

      {/* Main balanced 2-column workspace */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(360px,0.95fr)]">
        {/* Primary column: Agent Pipeline + Reasoning Trace */}
        <div className="min-w-0 space-y-6">
          <AgentActivity
            steps={run.steps}
            live={events}
            runStatus={displayStatus}
            hasPr={Boolean(run.pr_url || completed?.pr_url)}
          />

          <div className="surface-card p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-fg">Reasoning trace</h3>
                <p className="text-[11px] text-muted">
                  Numbered THINK → ACT → OBSERVE execution trajectory
                </p>
              </div>
              <span className="rounded-full border border-line bg-surface2 px-2.5 py-0.5 font-mono text-[11px] font-medium text-fg2 tabular-nums">
                {visibleStepCount} {visibleStepCount === 1 ? "step" : "steps"}
              </span>
            </div>
            <ReasoningTimeline steps={run.steps} live={events} />
          </div>
        </div>

        {/* Secondary inspector rail */}
        <div className="min-w-0 space-y-6 xl:sticky xl:top-20 xl:self-start">
          {run.error_message && (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/[0.06] p-5 dark:border-rose-500/35 dark:bg-rose-500/10">
              <div className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-rose-700 dark:text-rose-200">
                <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-300" />
                Failure reason
              </div>
              <div className="max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-rose-500/20 bg-surface/90 p-3 font-mono text-xs leading-relaxed text-rose-900 dark:bg-code/85 dark:text-rose-100/90">
                {run.error_message}
              </div>
            </div>
          )}

          {run.issue_body && (
            <div className="surface-card p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-fg">
                <GitBranch className="h-4 w-4 text-muted" />
                Issue description
              </div>
              <div className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-code p-3.5 text-xs leading-relaxed text-fg2">
                {run.issue_body}
              </div>
            </div>
          )}

          <div className="surface-card p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-fg">
                <FileCode2 className="h-4 w-4 text-muted" />
                Files touched
              </div>
              <span className="rounded-full border border-line bg-surface2 px-2 py-0.5 font-mono text-[11px] font-medium text-fg2 tabular-nums">
                {touchedFiles.length}
              </span>
            </div>
            <FileTree files={touchedFiles} />
          </div>

          <div className="surface-card p-5">
            <h3 className="mb-3 text-sm font-semibold text-fg">Patch diff</h3>
            <DiffViewer diff={diff} />
          </div>
        </div>
      </div>
    </div>
  );
}

function TelemetryCell({
  icon,
  label,
  value,
  mono,
  live,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
  live?: boolean;
  tone?: "success" | "danger" | "neutral";
}) {
  const valueTone = live
    ? "text-blue-600 dark:text-blue-300"
    : tone === "success"
      ? "text-emerald-700 dark:text-emerald-300"
      : tone === "danger"
        ? "text-rose-700 dark:text-rose-300"
        : "text-fg";

  return (
    <div className="min-w-0 px-5 py-3.5">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <div
        className={`mt-1.5 flex items-center gap-1.5 truncate text-[13px] font-semibold tabular-nums ${valueTone} ${
          mono ? "font-mono" : ""
        }`}
        title={value}
      >
        {live && (
          <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-blue-500 dark:bg-blue-400" />
        )}
        <span className="truncate">{value}</span>
      </div>
    </div>
  );
}

function testTone(data: Record<string, any> | null): "success" | "danger" | "neutral" {
  if (!data || Object.keys(data).length === 0) return "neutral";
  if (typeof data.failed === "number" && data.failed > 0) return "danger";
  if (typeof data.passed === "number" && data.passed > 0 && (data.failed ?? 0) === 0) {
    return "success";
  }
  return "neutral";
}

function formatTests(data: Record<string, any> | null): string {
  if (!data || Object.keys(data).length === 0) return "—";
  if (data.classification === "UNEXECUTED" && data.passed == null) return "Not detected";
  if (data.passed == null && data.failed == null) return "—";
  return `${data.passed ?? "?"} pass / ${data.failed ?? 0} fail`;
}
