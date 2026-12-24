import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import type { Stats } from "../../types";

const COLORS = ["#10b981", "#f43f5e", "#3b82f6"];

export function IssuesByStatus({ stats }: { stats: Stats }) {
  const data = [
    { name: "Solved", value: stats.solved },
    { name: "Failed", value: stats.failed },
    { name: "In progress", value: stats.in_progress },
  ];
  return (
    <div className="surface-card p-5">
      <h3 className="mb-4 text-sm font-semibold text-slate-200">Issues by status</h3>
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
    </div>
  );
}
