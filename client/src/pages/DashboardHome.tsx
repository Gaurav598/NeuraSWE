import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  FolderGit2,
  GitPullRequest,
  ListChecks,
  Timer,
  Footprints,
  Inbox,
} from "lucide-react";
import { useStats } from "../api/client";
import { AnimatedNumber } from "../components/AnimatedNumber";
import { StatsCard } from "../components/StatsCard";
import { StatusBadge } from "../components/StatusBadge";
import { SuccessRate } from "../components/charts/SuccessRate";
import { IssuesByStatus } from "../components/charts/IssuesByStatus";

export function DashboardHome() {
  const { data: stats, isLoading } = useStats();

  if (isLoading || !stats) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="skeleton-shimmer h-8 w-44 rounded-lg" />
          <div className="skeleton-shimmer h-4 w-72 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="surface-card skeleton-shimmer h-32" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="surface-card skeleton-shimmer h-72" />
          <div className="surface-card skeleton-shimmer h-72" />
        </div>
      </div>
    );
  }

  const successPct = Math.round(stats.success_rate * 100);

  return (
    <div className="space-y-7">
      <div className="stagger-in flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.03em] text-fg sm:text-[30px]">
            Command <span className="text-brand-gradient">Overview</span>
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Autonomous bug-fixing telemetry, resolution velocity, and live agent runs.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/repositories" className="btn-secondary">
            <FolderGit2 className="h-3.5 w-3.5" /> Repositories
          </Link>
          <Link to="/issues" className="btn-primary">
            Browse issues <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          label="Total runs"
          value={<AnimatedNumber value={stats.total_runs} />}
          sub={
            stats.in_progress > 0
              ? `${stats.in_progress} currently executing`
              : "All runs recorded"
          }
          tone="indigo"
          delayMs={40}
          icon={<ListChecks className="h-4 w-4" />}
        />
        <StatsCard
          label="Success rate"
          value={<AnimatedNumber value={successPct} suffix="%" />}
          sub={`${stats.solved} solved · ${stats.failed} failed`}
          tone="emerald"
          featured
          progressPct={successPct}
          delayMs={90}
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
        <StatsCard
          label="Avg steps"
          value={<AnimatedNumber value={stats.avg_steps} decimals={stats.avg_steps % 1 !== 0 ? 1 : 0} />}
          sub="ReAct turns per solved run"
          tone="slate"
          delayMs={140}
          icon={<Footprints className="h-4 w-4" />}
        />
        <StatsCard
          label="Avg duration"
          value={<AnimatedNumber value={stats.avg_duration_ms / 1000} decimals={1} suffix="s" />}
          sub="End-to-end resolution time"
          tone="amber"
          delayMs={190}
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
            className="inline-flex items-center gap-1 text-xs font-medium text-muted transition hover:text-fg"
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
            const railColor =
              r.status === "SOLVED"
                ? "bg-emerald-500"
                : r.status === "FAILED"
                  ? "bg-rose-500"
                  : r.status === "TIMEOUT"
                    ? "bg-amber-500"
                    : "bg-blue-500";

            return (
              <Link
                key={r.id}
                to={`/runs/${r.id}`}
                className="group relative flex flex-col gap-2.5 px-5 py-4 pl-6 transition hover:bg-surface2/55 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <span
                  className={`absolute bottom-3 left-2.5 top-3 w-[2.5px] rounded-full opacity-70 transition group-hover:opacity-100 ${railColor}`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="shrink-0 rounded-md border border-line bg-code px-1.5 py-0.5 font-mono text-[11px] font-semibold text-muted">
                      {keyLabel}
                    </span>
                    <span className="truncate text-[13.5px] font-semibold text-fg transition group-hover:text-accentFg">
                      {r.issue_title}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted tabular-nums">
                    <span className="font-mono text-[11px]">{r.total_steps} steps</span>
                    {r.duration_ms ? (
                      <>
                        <span className="text-subtle">·</span>
                        <span className="font-mono text-[11px]">
                          {(r.duration_ms / 1000).toFixed(1)}s
                        </span>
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
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      <GitPullRequest className="h-3 w-3" /> #{r.pr_number}
                    </span>
                  )}
                  <StatusBadge status={r.status} />
                  <ArrowRight className="hidden h-3.5 w-3.5 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-fg sm:inline" />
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
