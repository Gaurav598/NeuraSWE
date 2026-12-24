import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, ListChecks, Timer, Footprints } from "lucide-react";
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
        <div className="h-12 w-56 animate-pulse rounded-xl bg-panel2" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="surface-card h-28 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-50">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Autonomous bug-fixing telemetry and recent agent runs.
          </p>
        </div>
        <Link to="/issues" className="btn-primary">
          Browse issues <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard label="Total runs" value={stats.total_runs} icon={<ListChecks className="h-4 w-4" />} />
        <StatsCard
          label="Success rate"
          value={`${Math.round(stats.success_rate * 100)}%`}
          sub={`${stats.solved} solved · ${stats.failed} failed`}
          icon={<CheckCircle2 className="h-4 w-4 text-emerald-400" />}
        />
        <StatsCard label="Avg steps" value={stats.avg_steps} icon={<Footprints className="h-4 w-4" />} />
        <StatsCard
          label="Avg duration"
          value={`${(stats.avg_duration_ms / 1000).toFixed(1)}s`}
          icon={<Timer className="h-4 w-4" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SuccessRate runs={stats.recent} />
        <IssuesByStatus stats={stats} />
      </div>

      <div className="surface-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line/80 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-slate-200">Recent runs</h2>
          <Link to="/runs" className="text-xs font-medium text-blue-300 transition hover:text-blue-200">
            View all →
          </Link>
        </div>
        <div className="divide-y divide-line/70">
          {stats.recent.map((r) => (
            <Link
              key={r.id}
              to={`/runs/${r.id}`}
              className="flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-panel2/70"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-slate-100">
                  {r.source === "jira" && r.external_issue_key ? r.external_issue_key : `#${r.issue_number}`} ·{" "}
                  {r.issue_title}
                </div>
                <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                  {r.total_steps} steps
                  {r.pr_number ? ` · PR #${r.pr_number}` : ""}
                  {r.model ? ` · ${r.model}` : ""}
                </div>
              </div>
              <StatusBadge status={r.status} />
            </Link>
          ))}
          {stats.recent.length === 0 && (
            <div className="px-5 py-10 text-center text-sm text-slate-500">
              No runs yet. Connect a repository and trigger an issue to get started.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
