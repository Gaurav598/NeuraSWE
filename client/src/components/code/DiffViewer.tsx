import { useState } from "react";
import { Check, Copy, FileCode2, FileDiff } from "lucide-react";

/**
 * Clean unified-diff viewer with file headers, line-number gutter,
 * +/- summary chips, and one-click copy.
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
          <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 font-semibold text-emerald-700 dark:text-emerald-400">
            +{added}
          </span>
          <span className="rounded-md bg-rose-500/15 px-1.5 py-0.5 font-semibold text-rose-700 dark:text-rose-400">
            -{removed}
          </span>
          <span className="text-subtle">·</span>
          <span className="text-muted">{lines.length} lines</span>
        </div>
        <button
          type="button"
          onClick={copyDiff}
          className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-[10.5px] font-medium text-fg2 transition hover:border-lineStrong hover:bg-surface2 hover:text-fg"
        >
          {copied ? (
            <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Copy className="h-3 w-3" />
          )}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <div className="max-h-[55vh] overflow-auto font-mono text-[11.5px] leading-[1.6]">
        {lines.map((line, i) => {
          if (line.startsWith("diff --git ")) {
            const match = line.match(/b\/(.+)$/);
            const fileName = match ? match[1] : line;
            return (
              <div
                key={i}
                className="flex items-center gap-2 border-y border-line bg-surface2/80 px-3 py-1.5 text-[11px] font-semibold text-fg first:border-t-0"
              >
                <FileCode2 className="h-3.5 w-3.5 shrink-0 text-muted" />
                <span className="truncate">{fileName}</span>
              </div>
            );
          }

          let rowCls = "text-fg2";
          let gutterCls = "text-subtle";
          if (line.startsWith("+") && !line.startsWith("+++")) {
            rowCls =
              "bg-emerald-500/10 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-300";
            gutterCls = "text-emerald-600/70 dark:text-emerald-400/60";
          } else if (line.startsWith("-") && !line.startsWith("---")) {
            rowCls = "bg-rose-500/10 text-rose-900 dark:bg-rose-500/10 dark:text-rose-300";
            gutterCls = "text-rose-600/70 dark:text-rose-400/60";
          } else if (line.startsWith("@@")) {
            rowCls = "bg-sky-500/10 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300";
            gutterCls = "text-sky-500/60";
          } else if (
            line.startsWith("index ") ||
            line.startsWith("--- ") ||
            line.startsWith("+++ ")
          ) {
            rowCls = "bg-surface2/35 text-muted";
          }

          return (
            <div key={i} className={`flex min-w-max ${rowCls}`}>
              <span
                className={`w-10 shrink-0 select-none border-r border-line/50 px-2 text-right text-[10px] tabular-nums ${gutterCls}`}
              >
                {i + 1}
              </span>
              <span className="whitespace-pre px-3">{line || " "}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
