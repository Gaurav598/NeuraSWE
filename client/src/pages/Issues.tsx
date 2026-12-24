import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertTriangle, ExternalLink, Loader2, Play, RefreshCw, Search } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { triggerManualRun, useRepositories, useRepositoryIssues } from "../api/client";
import { StatusBadge } from "../components/StatusBadge";
import type { GitHubIssue, Repository } from "../types";

const PAGE_SIZE = 50;

export function Issues() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: repos, isLoading: reposLoading } = useRepositories();
  const readyRepos = useMemo(() => repos?.filter((repo) => repo.index_status === "READY") ?? [], [repos]);
  const [repoId, setRepoId] = useState("");
  const [state, setState] = useState("open");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [solvingIssue, setSolvingIssue] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const selectedRepo = repos?.find((repo) => repo.id === (repoId || readyRepos[0]?.id || repos?.[0]?.id));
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
      navigate(`/runs/${run.id}`);
    } catch (error: any) {
      setActionError(error?.response?.data?.detail || "Unable to start a run for this issue.");
    } finally {
      setSolvingIssue(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-50">Issues</h1>
          <p className="mt-1 text-sm text-slate-500">
            Fetch GitHub issues, choose one, and launch an autonomous NeuraSWE run.
          </p>
        </div>
        <button
          onClick={() => issues.refetch()}
          disabled={!selectedRepoId || issues.isFetching}
          className="btn-secondary"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${issues.isFetching ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {actionError && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-300" />
          <span>{actionError}</span>
        </div>
      )}

      <div className="surface-card p-5">
        <div className="grid gap-4 lg:grid-cols-[minmax(240px,1fr)_160px_minmax(240px,360px)]">
          <label className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Repository
            </span>
            <select
              value={selectedRepoId ?? ""}
              onChange={(event) => {
                setRepoId(event.target.value);
                setPage(1);
              }}
              className="input-dark w-full"
            >
              {readyRepos.map((repo) => (
                <option key={repo.id} value={repo.id}>
                  {repo.owner}/{repo.name}
                </option>
              ))}
              {repos?.filter((repo) => repo.index_status !== "READY").map((repo) => (
                <option key={repo.id} value={repo.id}>
                  {repo.owner}/{repo.name} ({repo.index_status})
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              State
            </span>
            <select
              value={state}
              onChange={(event) => {
                setState(event.target.value);
                setPage(1);
              }}
              className="input-dark w-full"
            >
              <option value="open">Open</option>
              <option value="closed">Closed</option>
              <option value="all">All</option>
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Search current page
            </span>
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-500" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="title, label, number"
                className="input-dark w-full pl-9"
              />
            </div>
          </label>
        </div>

        {selectedRepo && (
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line/70 pt-3.5 text-xs text-slate-500">
            <span>
              Selected: <span className="font-mono text-slate-300">{selectedRepo.owner}/{selectedRepo.name}</span>
            </span>
            <StatusBadge status={selectedRepo.index_status} />
            {selectedRepo.index_status !== "READY" && (
              <span className="text-amber-300/80">Index must be READY before solving issues.</span>
            )}
          </div>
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
            onClick={() => setPage((value) => Math.max(1, value - 1))}
            disabled={page <= 1}
            className="btn-secondary"
          >
            Previous
          </button>
          <span className="text-xs text-slate-500 tabular-nums">Page {page}</span>
          <button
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
    return <div className="surface-card p-8 text-center text-sm text-slate-500">Loading repositories…</div>;
  }
  if (!selectedRepo) {
    return (
      <div className="surface-card p-12 text-center">
        <div className="mx-auto max-w-md space-y-3">
          <h3 className="text-base font-semibold text-slate-200">No repositories available</h3>
          <p className="text-sm text-slate-400">
            No repositories are currently connected or indexed. To view and solve issues, you need to connect a repository and ensure its index status is READY.
          </p>
          <div className="pt-2">
            <Link to="/repositories" className="btn-success inline-flex items-center gap-2">
              Go to Repositories
            </Link>
          </div>
        </div>
      </div>
    );
  }
  if (issuesLoading) {
    return (
      <div className="surface-card p-10 text-center text-sm text-slate-500">
        <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-blue-300" />
        Fetching GitHub issues…
      </div>
    );
  }
  if (issuesError) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-200">
        Could not fetch GitHub issues. Check <code className="font-mono">GITHUB_PAT</code>, repository access, or GitHub rate limits.
      </div>
    );
  }
  if (issues.length === 0) {
    return <div className="surface-card p-10 text-center text-sm text-slate-500">No matching issues found.</div>;
  }

  return (
    <div className="space-y-3">
      {issues.map((issue) => (
        <div key={issue.number} className="surface-card surface-card-hover p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-line bg-panel2 px-2 py-0.5 font-mono text-xs text-slate-300">
                  #{issue.number}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-400">
                  {issue.state}
                </span>
                {issue.author && <span className="text-xs text-slate-500">by {issue.author}</span>}
              </div>
              <h2 className="break-words text-base font-semibold text-slate-100">{issue.title}</h2>
              {issue.body && (
                <p className="mt-2 line-clamp-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-400">
                  {issue.body}
                </p>
              )}
              {issue.labels.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {issue.labels.map((label) => (
                    <span
                      key={label.name}
                      className="rounded-full border border-line bg-ink/50 px-2.5 py-0.5 text-[11px] text-slate-300"
                    >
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
                onClick={() => onSolve(issue)}
                disabled={selectedRepo.index_status !== "READY" || solvingIssue === issue.number}
                className="btn-success"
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
