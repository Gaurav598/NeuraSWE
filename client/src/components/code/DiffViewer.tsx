import { useState } from "react";
import { Check, Copy, FileDiff } from "lucide-react";

/**
 * Lightweight unified-diff viewer with +/- summary counts and copy action.
 */
export function DiffViewer({ diff }: { diff: string }) {
  const [copied, setCopied] = useState(false);

  if (!diff || diff === "No changes yet.") {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-code/60 py-8 text-center">
        <FileDiff className="h-5 w-5 text-subtle" />
        <div className="text-xs text-muted">No changes yet.</div>
      </div>
    );
  }

  const lines = diff.split("\n");
  const added = lines.filter((l) => l.startsWith("+") && !l.startsWith("+++")).length;
  const removed = lines.filter((l) => l.startsWith("-") && !l.startsWith("---")).length;

  function copyDiff() {
    navigator.clipboard?.writeText(diff);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-code">
      <div className="flex items-center justify-between gap-2 border-b border-line bg-surface2/70 px-3 py-2 text-[11px]">
        <div className="flex items-center gap-2 font-mono tabular-nums">
          <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 font-semibold text-emerald-700 dark:text-emerald-400">
            +{added}
          </span>
          <span className="rounded bg-rose-500/10 px-1.5 py-0.5 font-semibold text-rose-700 dark:text-rose-400">
            -{removed}
          </span>
          <span className="text-subtle">·</span>
          <span className="text-muted">{lines.length} lines</span>
        </div>
        <button
          type="button"
          onClick={copyDiff}
          className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2 py-1 text-[10px] font-medium text-fg2 transition hover:border-lineStrong hover:bg-surface2 hover:text-fg"
        >
          {copied ? (
            <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Copy className="h-3 w-3" />
          )}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="max-h-[55vh] overflow-auto font-mono text-[11.5px] leading-relaxed">
        {lines.map((line, i) => {
          let cls = "text-fg2";
          if (line.startsWith("+") && !line.startsWith("+++")) {
            cls =
              "bg-emerald-500/12 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300";
          } else if (line.startsWith("-") && !line.startsWith("---")) {
            cls = "bg-rose-500/12 text-rose-800 dark:bg-rose-500/10 dark:text-rose-300";
          } else if (line.startsWith("@@")) {
            cls = "bg-indigo-500/10 text-indigo-700 dark:bg-indigo-500/12 dark:text-indigo-300";
          } else if (line.startsWith("diff ") || line.startsWith("index ")) {
            cls = "bg-surface2/60 font-medium text-muted";
          }
          return (
            <div key={i} className={`min-w-max whitespace-pre px-3 py-px ${cls}`}>
              {line || " "}
            </div>
          );
        })}
      </div>
    </div>
  );
}
