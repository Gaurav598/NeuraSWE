import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, RefreshCw, Plus, FolderGit2, Play, Trash2 } from "lucide-react";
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
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-50">Repositories</h1>
          {repos && (
            <span className="rounded-full border border-line bg-panel2 px-2.5 py-0.5 text-xs font-medium text-slate-400 tabular-nums">
              {repos.length}
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Connect GitHub repositories for RAG code indexing and autonomous runs.
        </p>
      </div>

      {actionError && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-300" />
          <span>{actionError}</span>
        </div>
      )}

      <div className="surface-card p-5">
        <h3 className="mb-3 text-sm font-semibold text-slate-200">Connect a repository</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            connect();
          }}
          className="flex flex-wrap items-center gap-3"
        >
          <input
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
            placeholder="owner (e.g. Gaurav598)"
            className="input-dark min-w-[180px]"
          />
          <span className="text-slate-600">/</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="repo name"
            className="input-dark min-w-[200px]"
          />
          <button type="submit" disabled={busy} className="btn-primary py-2.5">
            <Plus className="h-4 w-4" /> Connect & index
          </button>
        </form>
      </div>

      <div className="space-y-3">
        {isLoading && <div className="text-sm text-slate-500">Loading repositories…</div>}
        {repos?.map((r) => (
          <div
            key={r.id}
            className="surface-card surface-card-hover flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-panel2 text-blue-300">
                <FolderGit2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-slate-100">
                  {r.owner}/{r.name}
                </div>
                <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                  {r.files_indexed} files indexed
                  {r.last_indexed_sha ? (
                    <span className="ml-1.5 rounded bg-panel2 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                      {r.last_indexed_sha.slice(0, 7)}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <StatusBadge status={r.index_status} />
              <button onClick={() => reindex(r.id, `${r.owner}/${r.name}`)} className="btn-secondary py-1.5">
                <RefreshCw className="h-3.5 w-3.5" /> Re-index
              </button>
              <ManualTrigger repoId={r.id} onError={setActionError} />
              <button
                onClick={() => removeRepo(r.id, `${r.owner}/${r.name}`)}
                disabled={deletingId === r.id}
                title={`Delete ${r.owner}/${r.name}`}
                className="btn-secondary py-1.5 hover:border-rose-500/40 hover:text-rose-200"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deletingId === r.id ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        ))}
        {repos && repos.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line bg-panel/40 p-10 text-center text-sm text-slate-500">
            No repositories connected yet.
          </div>
        )}
      </div>
    </div>
  );
}

function ManualTrigger({ repoId, onError }: { repoId: string; onError: (msg: string | null) => void }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [num, setNum] = useState("");
  const [busy, setBusy] = useState(false);

  async function trigger() {
    const parsed = Number.parseInt(num.trim(), 10);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      onError("Enter a valid positive GitHub issue number.");
      return;
    }
    setBusy(true);
    onError(null);
    try {
      const run = await triggerManualRun(repoId, parsed);
      qc.invalidateQueries({ queryKey: ["runs"] });
      setNum("");
      if (run?.id) navigate(`/runs/${run.id}`);
    } catch (error: any) {
      onError(error?.response?.data?.detail || "Unable to trigger manual run.");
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
      className="flex items-center gap-2"
    >
      <input
        value={num}
        onChange={(e) => setNum(e.target.value)}
        placeholder="issue #"
        inputMode="numeric"
        className="input-dark w-24 py-1.5 text-xs"
      />
      <button type="submit" disabled={busy} className="btn-success py-1.5">
        <Play className="h-3 w-3" />
        {busy ? "Starting…" : "Run"}
      </button>
    </form>
  );
}
