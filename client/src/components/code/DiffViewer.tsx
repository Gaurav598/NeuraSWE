import { useState } from "react";
import { Check, Copy, FileDiff } from "lucide-react";

/**
 * Lightweight unified-diff viewer with +/- summary counts and copy action.
 */
export function DiffViewer({ diff }: { diff: string }) {
  const [copied, setCopied] = useState(false);

  if (!diff || diff === "No changes yet.") {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line/80 bg-ink/40 py-8 text-center">
        <FileDiff className="h-5 w-5 text-slate-600" />
        <div className="text-xs text-slate-500">No changes yet.</div>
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
    <div className="overflow-hidden rounded-xl border border-line bg-ink">
      <div className="flex items-center justify-between gap-2 border-b border-line/80 bg-panel2/60 px-3 py-2 text-[11px]">
        <div className="flex items-center gap-2 font-mono tabular-nums">
          <span className="text-emerald-400">+{added}</span>
          <span className="text-rose-400">-{removed}</span>
          <span className="text-slate-600">·</span>
          <span className="text-slate-400">{lines.length} lines</span>
        </div>
        <button
          onClick={copyDiff}
          className="inline-flex items-center gap-1 rounded-md border border-line bg-panel px-2 py-1 text-[10px] font-medium text-slate-300 transition hover:bg-panel2"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="max-h-[55vh] overflow-auto font-mono text-[11.5px] leading-relaxed">
        {lines.map((line, i) => {
          let cls = "text-slate-400";
          if (line.startsWith("+") && !line.startsWith("+++")) {
            cls = "bg-emerald-500/10 text-emerald-300";
          } else if (line.startsWith("-") && !line.startsWith("---")) {
            cls = "bg-rose-500/10 text-rose-300";
          } else if (line.startsWith("@@")) {
            cls = "bg-blue-500/10 text-blue-300";
          } else if (line.startsWith("diff ") || line.startsWith("index ")) {
            cls = "bg-panel2/40 text-slate-500";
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
