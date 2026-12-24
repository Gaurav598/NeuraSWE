import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp } from "lucide-react";
import type { RunSummary } from "../../types";

/** Cumulative success rate over the recent runs (oldest -> newest). */
export function SuccessRate({ runs }: { runs: RunSummary[] }) {
  const ordered = [...runs].reverse();
  let solved = 0;
  const data = ordered.map((r, i) => {
    if (r.status === "SOLVED") solved += 1;
    return { idx: i + 1, rate: Math.round((solved / (i + 1)) * 100) };
  });

  return (
    <div className="surface-card p-5">
      <h3 className="mb-4 text-sm font-semibold text-slate-200">Success rate trend</h3>
      {data.length === 0 ? (
        <div className="flex h-[230px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line/70 bg-ink/30 text-center">
          <TrendingUp className="h-5 w-5 text-slate-600" />
          <p className="text-xs font-medium text-slate-400">No trend data yet</p>
          <p className="text-[11px] text-slate-600">Complete a run to plot cumulative success rate.</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={230}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f293b" />
            <XAxis dataKey="idx" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} unit="%" tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{
                background: "#0f141f",
                border: "1px solid #1f293b",
                borderRadius: 12,
                fontSize: 12,
              }}
            />
            <Line
              type="monotone"
              dataKey="rate"
              stroke="#3b82f6"
              strokeWidth={2.5}
              dot={{ r: 3, fill: "#3b82f6", strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
