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
        <div className="h-10 w-44 animate-pulse rounded-xl bg-panel2" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="surface-card h-28 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const hoursSaved = Math.round((stats.solved * 45) / 60); // ~45 min/issue assumption

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">Analytics</h1>
        <p className="mt-1 text-sm text-slate-500">
          Performance trends across recent autonomous engineering runs.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatsCard
          label="Issues solved"
          value={stats.solved}
          icon={<CheckCircle2 className="h-4 w-4 text-emerald-400" />}
        />
        <StatsCard
          label="Success rate"
          value={`${Math.round(stats.success_rate * 100)}%`}
          icon={<Percent className="h-4 w-4 text-blue-300" />}
        />
        <StatsCard
          label="Est. engineer-hours saved"
          value={`${hoursSaved}h`}
          sub="~45 min/issue estimate"
          icon={<Clock className="h-4 w-4 text-amber-300" />}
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
