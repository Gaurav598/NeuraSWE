import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { PieChart as PieIcon } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";
import type { Stats } from "../../types";

export function IssuesByStatus({ stats }: { stats: Stats }) {
  const { isDark } = useTheme();
  const segments = [
    {
      name: "Solved",
      value: stats.solved,
      color: isDark ? "#10b981" : "#059669",
      dotClass: "bg-emerald-500",
    },
    {
      name: "Failed",
      value: stats.failed,
      color: isDark ? "#f43f5e" : "#e11d48",
      dotClass: "bg-rose-500",
    },
    {
      name: "In progress",
      value: stats.in_progress,
      color: isDark ? "#818cf8" : "#4f46e5",
      dotClass: "bg-indigo-500",
    },
  ];
  const total = stats.solved + stats.failed + stats.in_progress;

  const tooltipStyle = {
    backgroundColor: isDark ? "#101520" : "#ffffff",
    border: `1px solid ${isDark ? "#212b3e" : "#e2e8f0"}`,
    borderRadius: 12,
    fontSize: 12,
    color: isDark ? "#f1f5f9" : "#0f172a",
    boxShadow: isDark
      ? "0 16px 32px -12px rgba(0, 0, 0, 0.7)"
      : "0 12px 28px -10px rgba(15, 23, 42, 0.14)",
  };

  return (
    <div className="surface-card p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-fg">Issues by status</h3>
          <p className="mt-0.5 text-[11px] text-muted">
            Outcome distribution across all runs
          </p>
        </div>
        <span className="rounded-full border border-line bg-surface2 px-2.5 py-0.5 font-mono text-xs font-medium text-fg2 tabular-nums">
          {total} total
        </span>
      </div>

      {total === 0 ? (
        <div className="flex h-[230px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-code/60 text-center">
          <PieIcon className="h-5 w-5 text-subtle" />
          <p className="text-xs font-medium text-fg2">No issues tracked yet</p>
          <p className="text-[11px] text-muted">
            Status breakdown appears after your first run.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[minmax(0,1fr)_170px]">
          <div className="relative h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={segments}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={62}
                  outerRadius={88}
                  paddingAngle={3}
                  stroke="none"
                >
                  {segments.map((seg) => (
                    <Cell key={seg.name} fill={seg.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-semibold tracking-tight text-fg tabular-nums">
                {total}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                Runs
              </span>
            </div>
          </div>

          <div className="space-y-2">
            {segments.map((seg) => {
              const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
              return (
                <div
                  key={seg.name}
                  className="flex items-center justify-between gap-2 rounded-xl border border-line/70 bg-code/70 px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2 text-fg2">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${seg.dotClass}`} />
                    <span className="font-medium">{seg.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono tabular-nums">
                    <span className="font-semibold text-fg">{seg.value}</span>
                    <span className="text-[10px] text-muted">({pct}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
