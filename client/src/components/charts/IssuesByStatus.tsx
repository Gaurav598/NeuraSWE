import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { PieChart as PieIcon } from "lucide-react";
import type { Stats } from "../../types";

const COLORS = ["#10b981", "#f43f5e", "#3b82f6"];

export function IssuesByStatus({ stats }: { stats: Stats }) {
  const data = [
    { name: "Solved", value: stats.solved },
    { name: "Failed", value: stats.failed },
    { name: "In progress", value: stats.in_progress },
  ];
  const hasData = stats.solved + stats.failed + stats.in_progress > 0;

  return (
    <div className="surface-card p-5">
      <h3 className="mb-4 text-sm font-semibold text-slate-200">Issues by status</h3>
      {!hasData ? (
        <div className="flex h-[230px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line/70 bg-ink/30 text-center">
          <PieIcon className="h-5 w-5 text-slate-600" />
          <p className="text-xs font-medium text-slate-400">No issues tracked yet</p>
          <p className="text-[11px] text-slate-600">Status breakdown appears after your first run.</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={230}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={58}
              outerRadius={86}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "#0f141f",
                border: "1px solid #1f293b",
                borderRadius: 12,
                fontSize: 12,
              }}
            />
            <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
