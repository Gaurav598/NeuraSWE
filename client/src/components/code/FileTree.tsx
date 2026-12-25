import { FileCode2 } from "lucide-react";

export function FileTree({ files }: { files: string[] }) {
  if (files.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-code/60 py-6 text-center text-xs text-muted">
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
        const dotIdx = base.lastIndexOf(".");
        const ext = dotIdx > 0 ? base.slice(dotIdx + 1).toUpperCase() : "";

        return (
          <li
            key={f}
            className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-line/70 bg-code/70 px-3 py-2 text-xs transition hover:border-lineStrong hover:bg-surface2/70"
          >
            <div className="flex min-w-0 items-start gap-2">
              <FileCode2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" />
              <span className="min-w-0 break-all font-mono leading-relaxed">
                {dir && <span className="text-muted">{dir}</span>}
                <span className="font-semibold text-fg">{base}</span>
              </span>
            </div>
            {ext && (
              <span className="shrink-0 rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-muted">
                {ext}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
