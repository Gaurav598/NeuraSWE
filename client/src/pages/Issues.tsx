import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ExternalLink,
  FolderGit2,
  Inbox,
  Loader2,
  Play,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { triggerManualRun, useRepositories, useRepositoryIssues } from "../api/client";
import { useToast } from "../components/Toast";
import { StatusBadge } from "../components/StatusBadge";
import type { GitHubIssue, Repository } from "../types";

const PAGE_SIZE = 50;
const ISSUE_STATES = [
  { value: "open", label: "Open" },
  { value: "closed", label: "Closed" },
  { value: "all", label: "All" },
] as const;

export function Issues() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const { data: repos, isLoading: reposLoading } = useRepositories();
  const readyRepos = useMemo(
    () => repos?.filter((repo) => repo.index_status === "READY") ?? [],
    [repos]
  );
  const [repoId, setRepoId] = useState("");
  const [state, setState] = useState("open");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [solvingIssue, setSolvingIssue] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const selectedRepo = repos?.find(
    (repo) => repo.id === (repoId || readyRepos[0]?.id || repos?.[0]?.id)
  );
  const selectedRepoId = selectedRepo?.id;
  const issues = useRepositoryIssues(selectedRepoId, { state, page, page_size: PAGE_SIZE });

  const filteredIssues = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return issues.data?.items ?? [];
    return (issues.data?.items ?? []).filter((issue) => {
      return (
        issue.title.toLowerCase().includes(needle) ||
        issue.body.toLowerCase().includes(needle) ||
        String(issue.number).includes(needle) ||
        issue.labels.some((label) => label.name.toLowerCase().includes(needle))
      );
    });
  }, [issues.data?.items, search]);

  async function solve(issue: GitHubIssue) {
    if (!selectedRepoId) return;
    setSolvingIssue(issue.number);
    setActionError(null);
    try {
      const run = await triggerManualRun(selectedRepoId, issue.number);
      qc.invalidateQueries({ queryKey: ["runs"] });
      toast.success(`Started run for issue #${issue.number}.`);
      navigate(`/runs/${run.id}`);
    } catch (error: any) {
      const msg = error?.response?.data?.detail || "Unable to start a run for this issue.";
      setActionError(msg);
      toast.error(msg);
    } finally {
      setSolvingIssue(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="stagger-in flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.03em] text-fg sm:text-[28px]">
            GitHub <span className="text-brand-gradient">Issues</span>
          </h1>
          <p className="mt-1 text-sm text-muted">
            Select a GitHub issue and dispatch an autonomous NeuraSWE solve run.
          </p>
        </div>
        <button
          type="button"
          onClick={() => issues.refetch()}
          disabled={!selectedRepoId || issues.isFetching}
          className="btn-secondary"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${issues.isFetching ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {actionError && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300" />
          <span>{actionError}</span>
        </div>
      )}

      <div className="surface-card p-5">
        {reposLoading ? (
          <div className="grid gap-4 lg:grid-cols-[minmax(240px,1fr)_auto_minmax(220px,320px)]">
            <div className="h-10 animate-pulse rounded-xl bg-surface2" />
            <div className="h-10 w-44 animate-pulse rounded-xl bg-surface2" />
            <div className="h-10 animate-pulse rounded-xl bg-surface2" />
          </div>
        ) : !repos || repos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface2 text-muted">
              <FolderGit2 className="h-5 w-5" />
            </div>
            <p className="text-sm font-semibold text-fg">No repositories connected yet</p>
            <p className="mt-1 max-w-sm text-xs text-muted">
              Connect and index a GitHub repository first to browse its issues and launch runs.
            </p>
            <Link to="/repositories" className="btn-primary mt-4">
              Go to Repositories
            </Link>
          </div>
        ) : (
          <>
            <div className="grid items-end gap-4 lg:grid-cols-[minmax(240px,1fr)_auto_minmax(240px,340px)]">
              <label className="space-y-1.5">
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                  Repository
                </span>
                <select
                  value={selectedRepoId ?? ""}
                  onChange={(event) => {
                    setRepoId(event.target.value);
                    setPage(1);
                  }}
                  className="input-dark w-full font-medium"
                >
                  {readyRepos.map((repo) => (
                    <option key={repo.id} value={repo.id}>
                      {repo.owner}/{repo.name}
                    </option>
                  ))}
                  {repos
                    .filter((repo) => repo.index_status !== "READY")
                    .map((repo) => (
                      <option key={repo.id} value={repo.id}>
                        {repo.owner}/{repo.name} ({repo.index_status})
                      </option>
                    ))}
                </select>
              </label>

              <div className="space-y-1.5">
                <span className="block text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                  State
                </span>
                <div
                  role="tablist"
                  aria-label="Issue state"
                  className="inline-flex h-[38px] items-center gap-1 rounded-xl border border-line bg-code p-1"
                >
                  {ISSUE_STATES.map((item) => {
                    const active = state === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setState(item.value);
                          setPage(1);
                        }}
                        className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                          active
                            ? "bg-surface text-fg shadow-sm ring-1 ring-line"
                            : "text-muted hover:text-fg"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="space-y-1.5">
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                  Search current page
                </span>
                <div className="relative flex items-center">
                  <Search className="pointer-events-none absolute left-3 h-4 w-4 text-subtle" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="title, label, number"
                    className="input-dark w-full pl-9 pr-8"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                      className="absolute right-2.5 rounded-md p-0.5 text-muted transition hover:bg-surface2 hover:text-fg"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </label>
            </div>

            {selectedRepo && (
              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line/70 pt-3.5 text-xs text-muted">
                <span>
                  Repository:{" "}
                  <span className="font-mono font-semibold text-fg">
                    {selectedRepo.owner}/{selectedRepo.name}
                  </span>
                </span>
                <StatusBadge status={selectedRepo.index_status} />
                {selectedRepo.index_status !== "READY" && (
                  <span className="text-amber-700 dark:text-amber-300/90">
                    Index must be READY before solving issues.
                  </span>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <IssuesBody
        reposLoading={reposLoading}
        selectedRepo={selectedRepo}
        issuesLoading={issues.isLoading}
        issuesError={issues.error}
        issues={filteredIssues}
        solvingIssue={solvingIssue}
        onSolve={solve}
      />

      {issues.data && (
        <div className="surface-card flex items-center justify-between p-4 text-sm">
          <button
            type="button"
            onClick={() => setPage((value) => Math.max(1, value - 1))}
            disabled={page <= 1}
            className="btn-secondary"
          >
            Previous
          </button>
          <span className="font-mono text-xs text-muted tabular-nums">Page {page}</span>
          <button
            type="button"
            onClick={() => setPage((value) => value + 1)}
            disabled={!issues.data.has_more}
            className="btn-secondary"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

function IssuesBody({
  reposLoading,
  selectedRepo,
  issuesLoading,
  issuesError,
  issues,
  solvingIssue,
  onSolve,
}: {
  reposLoading: boolean;
  selectedRepo: Repository | undefined;
  issuesLoading: boolean;
  issuesError: unknown;
  issues: GitHubIssue[];
  solvingIssue: number | null;
  onSolve: (issue: GitHubIssue) => void;
}) {
  if (reposLoading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="surface-card skeleton-shimmer h-28" />
        ))}
      </div>
    );
  }
  if (!selectedRepo) {
    return null;
  }
  if (issuesLoading) {
    return (
      <div className="surface-card flex flex-col items-center justify-center gap-2.5 p-12 text-center text-sm text-muted">
        <Loader2 className="h-5 w-5 animate-spin text-fg" />
        Fetching GitHub issues…
      </div>
    );
  }
  if (issuesError) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-700 dark:text-rose-200">
        Could not fetch GitHub issues. Check <code className="font-mono">GITHUB_PAT</code>,
        repository access, or GitHub rate limits.
      </div>
    );
  }
  if (issues.length === 0) {
    return (
      <div className="surface-card flex flex-col items-center justify-center gap-2 p-12 text-center">
        <Inbox className="h-5 w-5 text-subtle" />
        <p className="text-sm font-medium text-fg2">No matching issues found</p>
        <p className="text-xs text-muted">Try changing the state filter or search query.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {issues.map((issue, idx) => (
        <div
          key={issue.number}
          style={{ ["--stagger-delay" as any]: `${Math.min(idx * 35, 280)}ms` }}
          className="surface-card surface-card-hover stagger-in p-5"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-line bg-code px-2 py-0.5 font-mono text-xs font-semibold text-fg2">
                  #{issue.number}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide ${
                    issue.state === "open"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-line bg-surface2 text-muted"
                  }`}
                >
                  {issue.state}
                </span>
                {issue.author && <span className="text-xs text-muted">by {issue.author}</span>}
              </div>
              <h2 className="break-words text-[15px] font-semibold leading-snug text-fg">
                {issue.title}
              </h2>
              {issue.body && (
                <p className="mt-2 line-clamp-3 whitespace-pre-wrap break-words text-[13.5px] leading-relaxed text-muted">
                  {issue.body}
                </p>
              )}
              {issue.labels.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {issue.labels.map((label) => (
                    <span
                      key={label.name}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface2/80 px-2.5 py-0.5 text-[11px] font-medium text-fg2"
                    >
                      {label.color && (
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: `#${label.color.replace(/^#/, "")}` }}
                        />
                      )}
                      {label.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <a
                href={issue.html_url}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                GitHub
              </a>
              <button
                type="button"
                onClick={() => onSolve(issue)}
                disabled={selectedRepo.index_status !== "READY" || solvingIssue === issue.number}
                className="btn-primary"
              >
                {solvingIssue === issue.number ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                Solve
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
