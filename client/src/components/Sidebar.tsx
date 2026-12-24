import { NavLink } from "react-router-dom";
import { LayoutDashboard, ListChecks, FolderGit2, BarChart3, Bot, CircleDot } from "lucide-react";
import { useHealth } from "../api/client";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/runs", label: "Runs", icon: ListChecks },
  { to: "/issues", label: "Issues", icon: CircleDot },
  { to: "/repositories", label: "Repositories", icon: FolderGit2 },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { data: health, isError } = useHealth();
  const isOk = !isError && health?.status === "ok";
  const isDegraded = !isError && health && health.status !== "ok";
  const statusDot = isError
    ? "bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.65)]"
    : isDegraded
      ? "bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.65)]"
      : isOk
        ? "bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.7)]"
        : "bg-slate-500";
  const statusText = isError
    ? "API Offline"
    : isDegraded
      ? "Service Degraded"
      : isOk
        ? "All Systems Ready"
        : "Checking health…";
  const serviceSummary = health?.services
    ? Object.entries(health.services)
        .map(([k, v]) => `${k}: ${v ? "ok" : "down"}`)
        .join(" · ")
    : "ReAct Loop · RAG · Docker Sandbox";

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-line/80 bg-panel/95 backdrop-blur-md">
      <div className="flex items-center gap-3 px-5 py-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/25 via-indigo-500/20 to-emerald-500/20 ring-1 ring-blue-400/30 shadow-glow">
          <Bot className="h-5 w-5 text-blue-300" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-[17px] font-semibold tracking-tight text-slate-50">
            NeuraSWE
          </div>
          <div className="truncate text-[11px] font-medium text-slate-500">
            Autonomous SWE Agent
          </div>
        </div>
      </div>

      <div className="px-4 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-600">
        Workspace
      </div>
      <nav className="flex flex-col gap-1 px-3">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? "bg-blue-500/15 text-blue-200 ring-1 ring-blue-500/25"
                  : "text-slate-400 hover:bg-panel2/90 hover:text-slate-100"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-blue-400" />
                )}
                <Icon
                  className={`h-4 w-4 shrink-0 transition ${
                    isActive ? "text-blue-300" : "text-slate-500 group-hover:text-slate-300"
                  }`}
                />
                <span className="truncate">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto border-t border-line/70 p-4">
        <div
          className="rounded-xl border border-line/80 bg-ink/60 px-3.5 py-3"
          title={serviceSummary}
        >
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
            <span className={`h-2 w-2 shrink-0 rounded-full ${statusDot}`} />
            <span className="truncate">{statusText}</span>
          </div>
          <div className="mt-1 truncate text-[11px] text-slate-500">
            ReAct Loop · RAG · Docker Sandbox
          </div>
        </div>
      </div>
    </aside>
  );
}
