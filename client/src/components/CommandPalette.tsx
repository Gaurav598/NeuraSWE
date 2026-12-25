import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  CircleDot,
  CornerDownLeft,
  FolderGit2,
  LayoutDashboard,
  ListChecks,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import { useRepositories, useStats } from "../api/client";
import { useTheme } from "../hooks/useTheme";

interface CommandItem {
  id: string;
  group: "Pages" | "Recent runs" | "Repositories" | "Preferences";
  label: string;
  hint?: string;
  status?: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { data: stats } = useStats();
  const { data: repos } = useRepositories();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const items = useMemo<CommandItem[]>(() => {
    const go = (to: string) => () => {
      navigate(to);
      onClose();
    };

    const list: CommandItem[] = [
      {
        id: "nav-dashboard",
        group: "Pages",
        label: "Dashboard",
        hint: "Telemetry & overview",
        icon: <LayoutDashboard className="h-4 w-4" />,
        onSelect: go("/"),
      },
      {
        id: "nav-runs",
        group: "Pages",
        label: "Runs",
        hint: "Execution history & live runs",
        icon: <ListChecks className="h-4 w-4" />,
        onSelect: go("/runs"),
      },
      {
        id: "nav-issues",
        group: "Pages",
        label: "Issues",
        hint: "Browse & solve GitHub issues",
        icon: <CircleDot className="h-4 w-4" />,
        onSelect: go("/issues"),
      },
      {
        id: "nav-repos",
        group: "Pages",
        label: "Repositories",
        hint: "Connected codebases & RAG index",
        icon: <FolderGit2 className="h-4 w-4" />,
        onSelect: go("/repositories"),
      },
      {
        id: "nav-analytics",
        group: "Pages",
        label: "Analytics",
        hint: "Success trends & step metrics",
        icon: <BarChart3 className="h-4 w-4" />,
        onSelect: go("/analytics"),
      },
      {
        id: "pref-theme",
        group: "Preferences",
        label: theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode",
        hint: "Toggle interface theme",
        icon: theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />,
        onSelect: () => {
          toggleTheme();
          onClose();
        },
      },
    ];

    for (const run of (stats?.recent ?? []).slice(0, 6)) {
      const key =
        run.source === "jira" && run.external_issue_key
          ? run.external_issue_key
          : `#${run.issue_number}`;
      list.push({
        id: `run-${run.id}`,
        group: "Recent runs",
        label: `${key} ${run.issue_title}`,
        hint: `${run.total_steps} steps`,
        status: run.status,
        icon: <ListChecks className="h-4 w-4" />,
        onSelect: go(`/runs/${run.id}`),
      });
    }

    for (const repo of (repos ?? []).slice(0, 5)) {
      list.push({
        id: `repo-${repo.id}`,
        group: "Repositories",
        label: `${repo.owner}/${repo.name}`,
        hint: `${repo.files_indexed} files`,
        status: repo.index_status,
        icon: <FolderGit2 className="h-4 w-4" />,
        onSelect: go("/repositories"),
      });
    }

    return list;
  }, [navigate, onClose, repos, stats?.recent, theme, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.hint && item.hint.toLowerCase().includes(q)) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => inputRef.current?.focus(), 10);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((idx) => (filtered.length ? (idx + 1) % filtered.length : 0));
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((idx) =>
          filtered.length ? (idx - 1 + filtered.length) % filtered.length : 0
        );
      } else if (event.key === "Enter" && filtered[activeIndex]) {
        event.preventDefault();
        filtered[activeIndex].onSelect();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose, filtered, activeIndex]);

  if (!open) return null;

  const groups = Array.from(new Set(filtered.map((item) => item.group)));

  return createPortal(
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-in w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-surface shadow-elevated">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to pages, runs, repositories, or theme…"
            className="w-full bg-transparent text-sm text-fg placeholder:text-subtle focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="rounded-md p-1 text-muted transition hover:bg-surface2 hover:text-fg"
              aria-label="Clear query"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <span className="kbd-chip shrink-0">ESC</span>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-10 text-center text-xs text-muted">
              No matching pages, runs, or commands.
            </div>
          ) : (
            groups.map((group) => {
              const groupItems = filtered.filter((item) => item.group === group);
              return (
                <div key={group} className="mb-2 last:mb-0">
                  <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-subtle">
                    {group}
                  </div>
                  <div className="space-y-0.5">
                    {groupItems.map((item) => {
                      const idx = filtered.indexOf(item);
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={item.onSelect}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] transition ${
                            isActive
                              ? "bg-surface2 text-fg"
                              : "text-fg2 hover:bg-surface2/60"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={`shrink-0 ${isActive ? "text-fg" : "text-muted"}`}
                            >
                              {item.icon}
                            </span>
                            <span className="truncate font-medium">{item.label}</span>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            {item.status && (
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${statusDotColor(item.status)}`}
                              />
                            )}
                            {item.hint && (
                              <span className="hidden font-mono text-[11px] text-muted sm:inline">
                                {item.hint}
                              </span>
                            )}
                            {isActive && <CornerDownLeft className="h-3.5 w-3.5 text-muted" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line bg-code/70 px-4 py-2 text-[11px] text-muted">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="kbd-chip">↑</span>
              <span className="kbd-chip">↓</span> navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="kbd-chip">↵</span> open
            </span>
          </div>
          <span className="font-mono text-[10px] text-subtle">NeuraSWE Command</span>
        </div>
      </div>
    </div>,
    document.body
  );
}

function statusDotColor(status: string): string {
  if (status === "SOLVED" || status === "READY") return "bg-emerald-500";
  if (status === "RUNNING" || status === "INDEXING") return "bg-blue-500";
  if (status === "FAILED") return "bg-rose-500";
  if (status === "TIMEOUT") return "bg-amber-500";
  return "bg-subtle";
}
