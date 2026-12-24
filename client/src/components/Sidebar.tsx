import { NavLink } from "react-router-dom";
import { LayoutDashboard, ListChecks, FolderGit2, BarChart3, Bot, CircleDot } from "lucide-react";
import { useHealth } from "../api/client";
import { ThemeToggle } from "./ThemeToggle";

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

  const services = health?.services ? Object.entries(health.services) : [];
  const healthyCount = services.filter(([, up]) => up).length;

  const statusDot = isError
    ? "bg-rose-500"
    : isDegraded
      ? "bg-amber-500"
      : isOk
        ? "bg-emerald-500"
        : "bg-subtle";

  const statusText = isError
    ? "API Offline"
    : isDegraded
      ? "Service Degraded"
      : isOk
        ? "All Systems Ready"
        : "Checking health…";

  const serviceSummary = services.length
    ? services.map(([k, v]) => `${k}: ${v ? "ok" : "down"}`).join(" · ")
    : "ReAct Loop · RAG · Docker Sandbox";

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-line bg-surface/95 backdrop-blur-md">
      {/* Brand header */}
      <div className="flex items-center gap-3 border-b border-line/70 px-5 py-5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-500/25 bg-indigo-500/10 text-indigo-600 shadow-sm dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-300">
          <Bot className="h-[18px] w-[18px]" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-[15px] font-semibold tracking-tight text-fg">
            NeuraSWE
          </div>
          <div className="truncate text-[11px] font-medium text-muted">
            Autonomous SWE Agent
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="px-5 pb-2 pt-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-subtle">
        Workspace
      </div>
      <nav aria-label="Main navigation" className="flex flex-col gap-1 px-3">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 ${
                isActive
                  ? "bg-indigo-500/10 text-indigo-700 ring-1 ring-indigo-500/20 dark:bg-indigo-500/15 dark:text-indigo-200 dark:ring-indigo-400/25"
                  : "text-muted hover:bg-surface2 hover:text-fg"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`absolute left-0 top-1/2 w-[3px] -translate-y-1/2 rounded-r-full transition-all duration-150 ${
                    isActive
                      ? "h-5 bg-indigo-600 dark:bg-indigo-400"
                      : "h-0 bg-transparent group-hover:h-3 group-hover:bg-lineStrong"
                  }`}
                />
                <Icon
                  className={`h-4 w-4 shrink-0 transition-colors ${
                    isActive
                      ? "text-indigo-600 dark:text-indigo-300"
                      : "text-subtle group-hover:text-fg2"
                  }`}
                />
                <span className="truncate">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer: Theme toggle + live runtime health */}
      <div className="mt-auto space-y-3 border-t border-line/70 p-4">
        <ThemeToggle />

        <div
          className="rounded-xl border border-line/80 bg-code px-3.5 py-3 transition hover:border-lineStrong"
          title={serviceSummary}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-fg2">
              <span className="relative flex h-2 w-2 shrink-0">
                {isOk && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                )}
                <span className={`relative inline-flex h-2 w-2 rounded-full ${statusDot}`} />
              </span>
              <span className="truncate">{statusText}</span>
            </div>
            {services.length > 0 && (
              <span className="shrink-0 font-mono text-[10px] font-medium text-muted tabular-nums">
                {healthyCount}/{services.length}
              </span>
            )}
          </div>
          <div className="mt-1 truncate text-[11px] text-muted">
            ReAct Loop · RAG · Sandbox
          </div>
        </div>
      </div>
    </aside>
  );
}
