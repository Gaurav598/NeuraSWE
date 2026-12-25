import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Search, X } from "lucide-react";
import { useHealth } from "../api/client";
import { AmbientBackdrop } from "./AmbientBackdrop";
import { BrandLogo } from "./BrandLogo";
import { Sidebar } from "./Sidebar";
import { ThemeToggle } from "./ThemeToggle";
import { CommandPalette } from "./CommandPalette";

function resolveBreadcrumb(pathname: string): {
  label: string;
  parent?: { label: string; to: string };
} {
  if (pathname === "/") return { label: "Overview" };
  if (pathname.startsWith("/runs/")) {
    return { label: "Run trace", parent: { label: "Runs", to: "/runs" } };
  }
  if (pathname.startsWith("/runs")) return { label: "Runs" };
  if (pathname.startsWith("/issues")) return { label: "Issues" };
  if (pathname.startsWith("/repositories")) return { label: "Repositories" };
  if (pathname.startsWith("/analytics")) return { label: "Analytics" };
  return { label: "Workspace" };
}

export function Layout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const location = useLocation();
  const { data: health, isError } = useHealth();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const crumb = resolveBreadcrumb(location.pathname);
  const services = health?.services ? Object.entries(health.services) : [];
  const healthyCount = services.filter(([, up]) => up).length;
  const isOk = !isError && health?.status === "ok";
  const isDegraded = !isError && health && health.status !== "ok";

  const statusDot = isError
    ? "bg-rose-500"
    : isDegraded
      ? "bg-amber-400"
      : isOk
        ? "bg-emerald-400"
        : "bg-subtle";

  const statusLabel = isError
    ? "Offline"
    : isDegraded
      ? "Degraded"
      : isOk
        ? "Operational"
        : "Checking";

  const statusTitle = services.length
    ? services.map(([k, v]) => `${k}: ${v ? "ok" : "down"}`).join(" · ")
    : "Checking backend services…";

  return (
    <div className="relative flex h-screen overflow-hidden text-fg">
      <AmbientBackdrop />

      {/* Desktop sidebar */}
      <div className="hidden md:flex">
        <Sidebar />
      </div>

      {/* Mobile / tablet drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="animate-backdrop-in fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex h-full shadow-elevated">
            <Sidebar onNavigate={() => setMobileOpen(false)} />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3.5 rounded-lg p-1.5 text-muted transition hover:bg-surface2 hover:text-fg"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Global frosted top command header */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line/80 bg-surface/65 px-4 backdrop-blur-xl sm:px-6 lg:px-10">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface/80 text-fg2 transition hover:bg-surface2 md:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="md:hidden">
              <BrandLogo size={28} />
            </div>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs">
              <Link
                to="/"
                className="hidden font-medium text-muted transition hover:text-fg sm:inline"
              >
                NeuraSWE
              </Link>
              <span className="hidden text-subtle sm:inline">/</span>
              {crumb.parent && (
                <>
                  <Link
                    to={crumb.parent.to}
                    className="font-medium text-muted transition hover:text-fg"
                  >
                    {crumb.parent.label}
                  </Link>
                  <span className="text-subtle">/</span>
                </>
              )}
              <span className="truncate font-semibold text-fg">{crumb.label}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Command palette trigger */}
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex h-8 items-center gap-2.5 rounded-xl border border-line bg-surface/75 px-2.5 text-xs text-muted backdrop-blur-md transition duration-150 hover:border-accent/40 hover:bg-surface2/90 hover:text-fg sm:w-56 sm:justify-between"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 shrink-0 text-accentFg" />
                <span className="hidden truncate sm:inline">Search or jump…</span>
              </span>
              <span className="kbd-chip hidden sm:inline-flex">⌘K</span>
            </button>

            {/* Live system health pill */}
            <div
              title={statusTitle}
              className="hidden h-8 items-center gap-2 rounded-xl border border-line bg-surface/75 px-3 text-xs font-medium text-fg2 backdrop-blur-md lg:inline-flex"
            >
              <span className="relative flex h-2 w-2">
                {isOk && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-65" />
                )}
                <span className={`relative inline-flex h-2 w-2 rounded-full ${statusDot}`} />
              </span>
              <span>{statusLabel}</span>
              {services.length > 0 && (
                <span className="font-mono text-[10.5px] text-muted tabular-nums">
                  {healthyCount}/{services.length}
                </span>
              )}
            </div>

            <div className="md:hidden">
              <ThemeToggle compact />
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 overflow-y-auto">
          <div
            key={location.pathname}
            className="page-enter mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-6 lg:px-10 lg:py-9"
          >
            {children}
          </div>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
