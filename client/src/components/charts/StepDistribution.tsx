import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { BarChart3 } from "lucide-react";
import type { RunSummary } from "../../types";

/** Distribution of step counts across completed runs. */
export function StepDistribution({ runs }: { runs: RunSummary[] }) {
  const buckets: Record<string, number> = { "1-5": 0, "6-10": 0, "11-15": 0, "16-20": 0, "21-25": 0 };
  runs.forEach((r) => {
    const s = r.total_steps;
    if (s <= 5) buckets["1-5"] += 1;
    else if (s <= 10) buckets["6-10"] += 1;
    else if (s <= 15) buckets["11-15"] += 1;
    else if (s <= 20) buckets["16-20"] += 1;
    else buckets["21-25"] += 1;
  });
  const data = Object.entries(buckets).map(([range, count]) => ({ range, count }));

  return (
    <div className="surface-card p-5">
      <h3 className="mb-4 text-sm font-semibold text-slate-200">Steps to solve</h3>
      {runs.length === 0 ? (
        <div className="flex h-[230px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line/70 bg-ink/30 text-center">
          <BarChart3 className="h-5 w-5 text-slate-600" />
          <p className="text-xs font-medium text-slate-400">No step history yet</p>
          <p className="text-[11px] text-slate-600">Step count distribution appears after runs complete.</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={230}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f293b" />
            <XAxis dataKey="range" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{
                background: "#0f141f",
                border: "1px solid #1f293b",
                borderRadius: 12,
                fontSize: 12,
              }}
              cursor={{ fill: "#ffffff08" }}
            />
            <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
