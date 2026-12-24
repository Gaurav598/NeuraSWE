import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  GitPullRequest,
  ListChecks,
  Timer,
  Footprints,
  Inbox,
} from "lucide-react";
import { useStats } from "../api/client";
import { StatsCard } from "../components/StatsCard";
import { StatusBadge } from "../components/StatusBadge";
import { SuccessRate } from "../components/charts/SuccessRate";
import { IssuesByStatus } from "../components/charts/IssuesByStatus";

export function DashboardHome() {
  const { data: stats, isLoading } = useStats();

  if (isLoading || !stats) {
    return (
      <div className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="h-7 w-40 animate-pulse rounded-lg bg-surface2" />
            <div className="h-4 w-72 animate-pulse rounded-lg bg-surface2/70" />
          </div>
          <div className="h-9 w-32 animate-pulse rounded-xl bg-surface2" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="surface-card h-28 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="surface-card h-72 animate-pulse" />
          <div className="surface-card h-72 animate-pulse" />
        </div>
      </div>
    );
  }

  const successPct = Math.round(stats.success_rate * 100);

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-fg">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            Autonomous bug-fixing telemetry and recent agent runs.
          </p>
        </div>
        <Link to="/issues" className="btn-primary">
          Browse issues <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          label="Total runs"
          value={stats.total_runs}
          sub={stats.in_progress > 0 ? `${stats.in_progress} currently active` : "All runs recorded"}
          tone="indigo"
          icon={<ListChecks className="h-4 w-4" />}
        />
        <StatsCard
          label="Success rate"
          value={`${successPct}%`}
          sub={`${stats.solved} solved · ${stats.failed} failed`}
          tone="emerald"
          featured
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
        <StatsCard
          label="Avg steps"
          value={stats.avg_steps}
          sub="ReAct turns per solved run"
          tone="slate"
          icon={<Footprints className="h-4 w-4" />}
        />
        <StatsCard
          label="Avg duration"
          value={`${(stats.avg_duration_ms / 1000).toFixed(1)}s`}
          sub="End-to-end resolution time"
          tone="amber"
          icon={<Timer className="h-4 w-4" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SuccessRate runs={stats.recent} />
        <IssuesByStatus stats={stats} />
      </div>

      <div className="surface-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-fg">Recent runs</h2>
            <p className="mt-0.5 text-[11px] text-muted">
              Latest autonomous engineering attempts
            </p>
          </div>
          <Link
            to="/runs"
            className="inline-flex items-center gap-1 text-xs font-medium text-accentFg transition hover:opacity-80"
          >
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="divide-y divide-line/70">
          {stats.recent.map((r) => {
            const keyLabel =
              r.source === "jira" && r.external_issue_key
                ? r.external_issue_key
                : `#${r.issue_number}`;
            return (
              <Link
                key={r.id}
                to={`/runs/${r.id}`}
                className="group flex flex-col gap-2 px-5 py-3.5 transition hover:bg-surface2/60 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="shrink-0 rounded-md border border-line bg-code px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted">
                      {keyLabel}
                    </span>
                    <span className="truncate text-sm font-medium text-fg transition group-hover:text-accentFg">
                      {r.issue_title}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted tabular-nums">
                    <span>{r.total_steps} steps</span>
                    {r.duration_ms ? (
                      <>
                        <span className="text-subtle">·</span>
                        <span>{(r.duration_ms / 1000).toFixed(1)}s</span>
                      </>
                    ) : null}
                    {r.model ? (
                      <>
                        <span className="text-subtle">·</span>
                        <span className="font-mono text-[11px]">{r.model}</span>
                      </>
                    ) : null}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2.5">
                  {r.pr_number && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                      <GitPullRequest className="h-3 w-3" /> #{r.pr_number}
                    </span>
                  )}
                  <StatusBadge status={r.status} />
                </div>
              </Link>
            );
          })}
          {stats.recent.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-2 px-5 py-12 text-center">
              <Inbox className="h-5 w-5 text-subtle" />
              <p className="text-sm font-medium text-fg2">No runs yet</p>
              <p className="text-xs text-muted">
                Connect a repository and trigger an issue to launch your first autonomous run.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
