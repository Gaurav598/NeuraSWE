import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { BarChart3 } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";
import type { RunSummary } from "../../types";

/** Distribution of step counts across completed runs. */
export function StepDistribution({ runs }: { runs: RunSummary[] }) {
  const { isDark } = useTheme();
  const buckets: Record<string, number> = {
    "1-5": 0,
    "6-10": 0,
    "11-15": 0,
    "16-20": 0,
    "21+": 0,
  };
  runs.forEach((r) => {
    const s = r.total_steps;
    if (s <= 5) buckets["1-5"] += 1;
    else if (s <= 10) buckets["6-10"] += 1;
    else if (s <= 15) buckets["11-15"] += 1;
    else if (s <= 20) buckets["16-20"] += 1;
    else buckets["21+"] += 1;
  });
  const data = Object.entries(buckets).map(([range, count]) => ({ range, count }));

  const gridColor = isDark ? "#212b3e" : "#e2e8f0";
  const axisColor = isDark ? "#94a3b8" : "#64748b";
  const barColor = isDark ? "#10b981" : "#059669";
  const cursorFill = isDark ? "rgba(255, 255, 255, 0.04)" : "rgba(15, 23, 42, 0.04)";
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
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-fg">Steps to solve</h3>
        <p className="mt-0.5 text-[11px] text-muted">
          Distribution of ReAct loop steps per run
        </p>
      </div>

      {runs.length === 0 ? (
        <div className="flex h-[230px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-code/60 text-center">
          <BarChart3 className="h-5 w-5 text-subtle" />
          <p className="text-xs font-medium text-fg2">No step history yet</p>
          <p className="text-[11px] text-muted">
            Step count distribution appears after runs complete.
          </p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={230}>
          <BarChart data={data} margin={{ top: 6, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis
              dataKey="range"
              stroke={axisColor}
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke={axisColor}
              fontSize={11}
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ fill: cursorFill }}
              formatter={(value: number) => [value, "Runs"]}
            />
            <Bar dataKey="count" fill={barColor} radius={[6, 6, 0, 0]} maxBarSize={44} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
