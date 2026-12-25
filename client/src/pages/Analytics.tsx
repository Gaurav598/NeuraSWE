import { CheckCircle2, Clock, Percent } from "lucide-react";
import { useStats } from "../api/client";
import { AnimatedNumber } from "../components/AnimatedNumber";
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
          <div className="skeleton-shimmer h-8 w-40 rounded-lg" />
          <div className="skeleton-shimmer h-4 w-72 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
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

  const hoursSaved = Math.round((stats.solved * 45) / 60);
  const successPct = Math.round(stats.success_rate * 100);

  return (
    <div className="space-y-7">
      <div className="stagger-in">
        <h1 className="text-2xl font-bold tracking-[-0.03em] text-fg sm:text-[28px]">
          Performance <span className="text-brand-gradient">Analytics</span>
        </h1>
        <p className="mt-1 text-sm text-muted">
          Resolution accuracy, step efficiency, and outcome distribution across runs.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatsCard
          label="Issues solved"
          value={<AnimatedNumber value={stats.solved} />}
          sub={`${stats.total_runs} total runs tracked`}
          tone="emerald"
          featured
          delayMs={40}
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
        <StatsCard
          label="Success rate"
          value={<AnimatedNumber value={successPct} suffix="%" />}
          sub={`${stats.failed} failed · ${stats.in_progress} active`}
          tone="indigo"
          progressPct={successPct}
          delayMs={90}
          icon={<Percent className="h-4 w-4" />}
        />
        <StatsCard
          label="Est. engineer-hours saved"
          value={<AnimatedNumber value={hoursSaved} suffix="h" />}
          sub="~45 min/issue estimate"
          tone="amber"
          delayMs={140}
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
