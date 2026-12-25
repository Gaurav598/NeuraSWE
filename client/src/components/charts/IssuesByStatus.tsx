import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { PieChart as PieIcon } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";
import type { Stats } from "../../types";

interface PieTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    payload?: { color?: string };
  }>;
  total: number;
}

function StatusTooltip({ active, payload, total }: PieTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  const value = Number(item.value ?? 0);
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <div className="pointer-events-none flex items-center gap-2.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs shadow-elevated">
      <span
        className="h-2.5 w-2.5 shrink-0 rounded-full"
        style={{ backgroundColor: item.payload?.color }}
      />
      <span className="font-medium text-fg2">{item.name}</span>
      <span className="font-mono font-semibold text-fg tabular-nums">{value}</span>
      <span className="font-mono text-[10px] text-muted tabular-nums">({pct}%)</span>
    </div>
  );
}

export function IssuesByStatus({ stats }: { stats: Stats }) {
  const { isDark } = useTheme();
  const segments = [
    {
      name: "Solved",
      value: stats.solved,
      color: isDark ? "#34d399" : "#059669",
      dotClass: "bg-emerald-400",
    },
    {
      name: "Failed",
      value: stats.failed,
      color: isDark ? "#fb7185" : "#e11d48",
      dotClass: "bg-rose-400",
    },
    {
      name: "In progress",
      value: stats.in_progress,
      color: isDark ? "#38bdf8" : "#0284c7",
      dotClass: "bg-sky-400",
    },
  ];
  const total = stats.solved + stats.failed + stats.in_progress;

  return (
    <div className="surface-card p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-fg">Issues by status</h3>
          <p className="mt-0.5 text-[11px] text-muted">
            Outcome distribution across all runs
          </p>
        </div>
        <span className="rounded-full border border-line bg-surface2 px-2.5 py-0.5 font-mono text-xs font-semibold text-fg2 tabular-nums">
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
        <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[minmax(0,1fr)_176px]">
          <div className="relative h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={segments}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={64}
                  outerRadius={88}
                  paddingAngle={3}
                  stroke="none"
                >
                  {segments.map((seg) => (
                    <Cell key={seg.name} fill={seg.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={<StatusTooltip total={total} />}
                  wrapperStyle={{ outline: "none", zIndex: 20 }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-2xl font-bold tracking-tight text-fg tabular-nums">
                {total}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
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
                  className="flex items-center justify-between gap-2 rounded-xl border border-line/80 bg-code px-3 py-2 text-xs"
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
