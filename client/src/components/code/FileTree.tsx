import { FileCode2 } from "lucide-react";

export function FileTree({ files }: { files: string[] }) {
  if (files.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line/80 bg-ink/40 py-6 text-center text-xs text-slate-500">
        No files touched yet.
      </div>
    );
  }
  return (
    <ul className="space-y-1.5">
      {files.map((f) => {
        const idx = f.lastIndexOf("/");
        const dir = idx >= 0 ? f.slice(0, idx + 1) : "";
        const base = idx >= 0 ? f.slice(idx + 1) : f;
        return (
          <li
            key={f}
            className="flex min-w-0 items-start gap-2.5 rounded-lg border border-line/50 bg-ink/40 px-3 py-2 text-xs transition hover:border-line hover:bg-panel2/60"
          >
            <FileCode2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-300/80" />
            <span className="min-w-0 break-all font-mono leading-relaxed">
              {dir && <span className="text-slate-500">{dir}</span>}
              <span className="font-medium text-slate-200">{base}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
