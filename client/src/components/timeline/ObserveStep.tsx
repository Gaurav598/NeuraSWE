import { useState } from "react";
import { Eye, ChevronDown } from "lucide-react";

export function ObserveStep({ observation }: { observation: string }) {
  const long = observation.length > 420;
  const [open, setOpen] = useState(!long);
  const shown = open ? observation : observation.slice(0, 420) + " …";

  return (
    <div className="animate-step-in min-w-0 rounded-xl border border-line bg-surface2/45 p-4 dark:bg-code/75">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-line bg-surface text-muted">
            <Eye className="h-3.5 w-3.5" />
          </span>
          Observe
        </div>
        {long && (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-0.5 text-[11px] font-medium text-muted transition hover:border-lineStrong hover:bg-surface2 hover:text-fg"
          >
            <ChevronDown
              className={`h-3 w-3 transition-transform duration-150 ${open ? "rotate-0" : "-rotate-90"}`}
            />
            {open ? "Collapse" : `Expand (${observation.length.toLocaleString()} chars)`}
          </button>
        )}
      </div>
      <pre className="max-h-[420px] max-w-full overflow-auto whitespace-pre-wrap break-words rounded-lg border border-line/70 bg-code p-3 font-mono text-xs leading-relaxed text-fg2">
        {shown}
      </pre>
    </div>
  );
}
