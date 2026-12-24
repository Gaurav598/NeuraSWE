import { CheckCircle2, Clock, Percent } from "lucide-react";
import { useStats } from "../api/client";
import { SuccessRate } from "../components/charts/SuccessRate";
import { StepDistribution } from "../components/charts/StepDistribution";
import { IssuesByStatus } from "../components/charts/IssuesByStatus";
import { StatsCard } from "../components/StatsCard";

export function Analytics() {
  const { data: stats, isLoading } = useStats();
  if (isLoading || !stats) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="h-7 w-36 animate-pulse rounded-lg bg-surface2" />
          <div className="h-4 w-72 animate-pulse rounded-lg bg-surface2/70" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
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

  const hoursSaved = Math.round((stats.solved * 45) / 60); // ~45 min/issue assumption

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-fg">Analytics</h1>
        <p className="mt-1 text-sm text-muted">
          Performance trends across recent autonomous engineering runs.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatsCard
          label="Issues solved"
          value={stats.solved}
          sub={`${stats.total_runs} total runs tracked`}
          tone="emerald"
          featured
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
        <StatsCard
          label="Success rate"
          value={`${Math.round(stats.success_rate * 100)}%`}
          sub={`${stats.failed} failed · ${stats.in_progress} active`}
          tone="indigo"
          icon={<Percent className="h-4 w-4" />}
        />
        <StatsCard
          label="Est. engineer-hours saved"
          value={`${hoursSaved}h`}
          sub="~45 min/issue estimate"
          tone="amber"
          icon={<Clock className="h-4 w-4" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SuccessRate runs={stats.recent} />
        <StepDistribution runs={stats.recent} />
      </div>
      <IssuesByStatus stats={stats} />
    </div>
  );
}
