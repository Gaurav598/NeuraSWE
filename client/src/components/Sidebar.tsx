import { NavLink } from "react-router-dom";
import { LayoutDashboard, ListChecks, FolderGit2, BarChart3, CircleDot } from "lucide-react";
import { useStats } from "../api/client";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/runs", label: "Runs", icon: ListChecks },
  { to: "/issues", label: "Issues", icon: CircleDot },
  { to: "/repositories", label: "Repositories", icon: FolderGit2 },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { data: stats } = useStats();
  const activeRuns = stats?.in_progress ?? 0;

  return (
    <aside className="flex h-full w-[248px] shrink-0 flex-col border-r border-line/80 bg-surface/65 backdrop-blur-xl">
      {/* Custom Brand Identity */}
      <div className="flex h-14 items-center gap-3 border-b border-line/70 px-5">
        <BrandLogo size={34} />
        <div className="min-w-0 leading-tight">
          <div className="truncate font-display text-[16px] font-bold tracking-[-0.025em] text-fg">
            Neura<span className="text-brand-gradient">SWE</span>
          </div>
          <div className="truncate text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
            Autonomous Engine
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
              `group relative flex items-center justify-between gap-2 overflow-hidden rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/35 ${
                isActive
                  ? "bg-gradient-to-r from-sky-500/15 via-cyan-500/10 to-emerald-500/10 text-fg shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ring-1 ring-sky-500/25 dark:from-sky-400/15 dark:via-cyan-400/10 dark:to-emerald-400/10 dark:ring-sky-400/25"
                  : "text-muted hover:bg-surface2/70 hover:text-fg"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`absolute left-0 top-1/2 w-[3px] -translate-y-1/2 rounded-r-full bg-gradient-to-b from-sky-400 to-emerald-400 transition-all duration-200 ${
                    isActive ? "h-5 opacity-100" : "h-0 opacity-0 group-hover:h-2.5 group-hover:opacity-40"
                  }`}
                />
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                      isActive ? "text-accentFg" : "text-subtle group-hover:text-fg2"
                    }`}
                  />
                  <span className="truncate">{label}</span>
                </span>
                {to === "/runs" && activeRuns > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/35 bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-700 tabular-nums dark:text-sky-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
                    {activeRuns}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="mt-auto space-y-3 border-t border-line/70 p-4">
        <ThemeToggle />
        <div className="relative overflow-hidden rounded-xl border border-line/80 bg-code/80 px-3.5 py-3">
          <div className="pointer-events-none absolute -right-4 -top-4 h-14 w-14 rounded-full bg-sky-500/15 blur-xl" />
          <div className="relative flex items-center gap-2 text-[11px] font-semibold text-fg2">
            <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-sky-400 to-emerald-400" />
            <span>ReAct · RAG · Sandbox</span>
          </div>
          <div className="relative mt-1 text-[10.5px] text-muted">
            Autonomous multi-provider engine
          </div>
        </div>
      </div>
    </aside>
  );
}
