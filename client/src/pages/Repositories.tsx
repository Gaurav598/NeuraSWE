import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  RefreshCw,
  Plus,
  FolderGit2,
  Play,
  Trash2,
  GitCommitHorizontal,
  Files,
} from "lucide-react";
import {
  useRepositories,
  connectRepository,
  reindexRepository,
  deleteRepository,
  triggerManualRun,
} from "../api/client";
import { useConfirm } from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import { StatusBadge } from "../components/StatusBadge";

export function Repositories() {
  const { data: repos, isLoading } = useRepositories();
  const qc = useQueryClient();
  const confirm = useConfirm();
  const toast = useToast();
  const [owner, setOwner] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function connect() {
    const trimmedOwner = owner.trim();
    const trimmedName = name.trim();
    if (!trimmedOwner || !trimmedName) return;
    setBusy(true);
    setActionError(null);
    try {
      await connectRepository(trimmedOwner, trimmedName);
      setOwner("");
      setName("");
      toast.success(`Connected ${trimmedOwner}/${trimmedName} — indexing started.`);
      qc.invalidateQueries({ queryKey: ["repositories"] });
    } catch (error: any) {
      const msg = error?.response?.data?.detail || "Unable to connect repository.";
      setActionError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  async function reindex(repoId: string, fullName: string) {
    setActionError(null);
    try {
      await reindexRepository(repoId);
      toast.info(`Re-indexing started for ${fullName}.`);
      qc.invalidateQueries({ queryKey: ["repositories"] });
    } catch (error: any) {
      const msg = error?.response?.data?.detail || "Unable to start re-indexing.";
      setActionError(msg);
      toast.error(msg);
    }
  }

  async function removeRepo(repoId: string, fullName: string) {
    const ok = await confirm({
      title: "Delete repository?",
      description:
        "This permanently removes the repository, its run history, and its vector search index.",
      target: fullName,
      confirmLabel: "Delete repository",
      tone: "danger",
    });
    if (!ok) return;
    setDeletingId(repoId);
    setActionError(null);
    try {
      await deleteRepository(repoId);
      toast.success(`Deleted ${fullName}.`);
      qc.invalidateQueries({ queryKey: ["repositories"] });
      qc.invalidateQueries({ queryKey: ["runs"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    } catch (error: any) {
      const msg = error?.response?.data?.detail || "Unable to delete repository.";
      setActionError(msg);
      toast.error(msg);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="stagger-in flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-[-0.03em] text-fg sm:text-[28px]">
              Connected <span className="text-brand-gradient">Repositories</span>
            </h1>
            {repos && (
              <span className="rounded-full border border-line bg-surface2/80 px-2.5 py-0.5 font-mono text-xs font-semibold text-fg2 tabular-nums">
                {repos.length}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted">
            Connect GitHub repositories for RAG code indexing and autonomous issue runs.
          </p>
        </div>
      </div>

      {actionError && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Terminal-inspired GitHub URL connect bar */}
      <div className="surface-card p-5">
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-fg">Connect a GitHub repository</h3>
          <p className="mt-0.5 text-xs text-muted">
            Clones the default branch and indexes source files into ChromaDB for semantic search.
          </p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            connect();
          }}
          className="flex flex-wrap items-center gap-2.5"
        >
          <div className="flex min-w-[260px] flex-1 flex-wrap items-center rounded-xl border border-line bg-code px-3 py-1.5 transition focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20 sm:flex-initial">
            <span className="select-none font-mono text-xs text-subtle">github.com/</span>
            <input
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="owner"
              aria-label="Repository owner"
              className="w-32 bg-transparent px-1 py-0.5 font-mono text-xs text-fg placeholder:text-subtle focus:outline-none sm:w-36"
            />
            <span className="select-none font-mono text-xs text-subtle">/</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="repository"
              aria-label="Repository name"
              className="w-36 bg-transparent px-1 py-0.5 font-mono text-xs text-fg placeholder:text-subtle focus:outline-none sm:w-44"
            />
          </div>
          <button type="submit" disabled={busy} className="btn-primary py-2.5">
            <Plus className="h-3.5 w-3.5" />
            {busy ? "Connecting…" : "Connect & index"}
          </button>
        </form>
      </div>

      <div className="space-y-3">
        {isLoading &&
          [0, 1, 2].map((i) => <div key={i} className="surface-card skeleton-shimmer h-20" />)}

        {repos?.map((r, idx) => (
          <div
            key={r.id}
            style={{ ["--stagger-delay" as any]: `${idx * 45}ms` }}
            className="surface-card surface-card-hover spotlight-card stagger-in flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface2 text-fg">
                <FolderGit2 className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="truncate font-mono text-[13.5px] font-semibold text-fg">
                  <span className="font-normal text-muted">{r.owner}/</span>
                  {r.name}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-muted tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Files className="h-3 w-3 text-subtle" />
                    {r.files_indexed} files indexed
                  </span>
                  {r.last_indexed_sha && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-line bg-code px-1.5 py-0.5 font-mono text-[10px] text-fg2">
                      <GitCommitHorizontal className="h-3 w-3 text-subtle" />
                      {r.last_indexed_sha.slice(0, 7)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <StatusBadge status={r.index_status} />
              <button
                type="button"
                onClick={() => reindex(r.id, `${r.owner}/${r.name}`)}
                className="btn-secondary py-1.5"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Re-index
              </button>
              <ManualTrigger repoId={r.id} onError={setActionError} />
              <button
                type="button"
                onClick={() => removeRepo(r.id, `${r.owner}/${r.name}`)}
                disabled={deletingId === r.id}
                title={`Delete ${r.owner}/${r.name}`}
                className="btn-secondary py-1.5 hover:border-rose-500/40 hover:text-rose-700 dark:hover:text-rose-200"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deletingId === r.id ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        ))}

        {repos && repos.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-surface/60 p-12 text-center">
            <FolderGit2 className="h-5 w-5 text-subtle" />
            <p className="text-sm font-medium text-fg2">No repositories connected yet</p>
            <p className="text-xs text-muted">
              Add a GitHub repository above to index its files for semantic code search.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function ManualTrigger({
  repoId,
  onError,
}: {
  repoId: string;
  onError: (msg: string | null) => void;
}) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const [num, setNum] = useState("");
  const [busy, setBusy] = useState(false);

  async function trigger() {
    const parsed = Number.parseInt(num.trim(), 10);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      const msg = "Enter a valid positive GitHub issue number.";
      onError(msg);
      toast.error(msg);
      return;
    }
    setBusy(true);
    onError(null);
    try {
      const run = await triggerManualRun(repoId, parsed);
      qc.invalidateQueries({ queryKey: ["runs"] });
      toast.success(`Started run for issue #${parsed}.`);
      setNum("");
      if (run?.id) navigate(`/runs/${run.id}`);
    } catch (error: any) {
      const msg = error?.response?.data?.detail || "Unable to trigger manual run.";
      onError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        trigger();
      }}
      className="flex items-center gap-1.5"
    >
      <input
        value={num}
        onChange={(e) => setNum(e.target.value)}
        placeholder="issue #"
        inputMode="numeric"
        className="input-dark w-20 py-1.5 font-mono text-xs"
      />
      <button type="submit" disabled={busy} className="btn-success py-1.5">
        <Play className="h-3 w-3" />
        {busy ? "Starting…" : "Run"}
      </button>
    </form>
  );
}
