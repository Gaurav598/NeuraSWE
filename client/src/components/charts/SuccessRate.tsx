import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";
import type { RunSummary } from "../../types";

interface RateTooltipProps {
  active?: boolean;
  payload?: Array<{
    value?: number;
    payload?: { idx?: string; issue?: string };
  }>;
}

function RateTooltip({ active, payload }: RateTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="pointer-events-none max-w-[230px] rounded-xl border border-line bg-surface px-3 py-2 text-xs shadow-elevated">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] text-muted">Run {item.payload?.idx}</span>
        <span className="font-mono font-semibold text-accentFg tabular-nums">
          {item.value ?? 0}%
        </span>
      </div>
      {item.payload?.issue && (
        <div className="mt-1 truncate text-[11px] text-fg2">{item.payload.issue}</div>
      )}
    </div>
  );
}

/** Cumulative success rate over the recent runs (oldest -> newest). */
export function SuccessRate({ runs }: { runs: RunSummary[] }) {
  const { isDark } = useTheme();
  const ordered = [...runs].reverse();
  let solved = 0;
  const data = ordered.map((r, i) => {
    if (r.status === "SOLVED") solved += 1;
    return {
      idx: `#${i + 1}`,
      rate: Math.round((solved / (i + 1)) * 100),
      issue: r.issue_title || `Issue #${r.issue_number}`,
    };
  });

  const latestRate = data.length ? data[data.length - 1].rate : null;
  const gridColor = isDark ? "rgba(148,163,184,0.1)" : "#e2e8f0";
  const axisColor = isDark ? "#8695af" : "#627087";
  const strokeColor = isDark ? "#38bdf8" : "#0284c7";

  return (
    <div className="surface-card p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-fg">Success rate trend</h3>
          <p className="mt-0.5 text-[11px] text-muted">
            Cumulative pass rate across recent runs
          </p>
        </div>
        {latestRate !== null && (
          <span className="rounded-full border border-sky-500/25 bg-sky-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-sky-700 tabular-nums dark:text-sky-300">
            {latestRate}%
          </span>
        )}
      </div>

      {data.length === 0 ? (
        <div className="flex h-[230px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-code/60 text-center">
          <TrendingUp className="h-5 w-5 text-subtle" />
          <p className="text-xs font-medium text-fg2">No trend data yet</p>
          <p className="text-[11px] text-muted">
            Complete a run to plot cumulative success rate.
          </p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={230}>
          <AreaChart data={data} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="successRateFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity={isDark ? 0.24 : 0.14} />
                <stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis
              dataKey="idx"
              stroke={axisColor}
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              domain={[0, 100]}
              stroke={axisColor}
              fontSize={11}
              unit="%"
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              content={<RateTooltip />}
              wrapperStyle={{ outline: "none", zIndex: 20 }}
            />
            <Area
              type="monotone"
              dataKey="rate"
              stroke={strokeColor}
              strokeWidth={2.25}
              fill="url(#successRateFill)"
              dot={{ r: 3, fill: strokeColor, strokeWidth: 0 }}
              activeDot={{ r: 5, strokeWidth: 2, stroke: isDark ? "#101114" : "#ffffff" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
