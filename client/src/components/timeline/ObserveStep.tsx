import { useState } from "react";
import { Eye, ChevronDown } from "lucide-react";

export function ObserveStep({ observation }: { observation: string }) {
  const long = observation.length > 360;
  const [open, setOpen] = useState(!long);
  const shown = open ? observation : observation.slice(0, 360) + " …";

  return (
    <div className="min-w-0 rounded-xl border border-line bg-surface/80 p-3.5 dark:bg-surface2/45">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-muted">
          <Eye className="h-3.5 w-3.5" />
          Observe
        </div>
        {long && (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface2/80 px-2 py-0.5 text-[10.5px] font-medium text-muted transition hover:border-accent/40 hover:text-fg"
          >
            <ChevronDown
              className={`h-3 w-3 transition-transform duration-200 ${open ? "rotate-0" : "-rotate-90"}`}
            />
            {open ? "Collapse" : `Expand (${observation.length.toLocaleString()} chars)`}
          </button>
        )}
      </div>
      <pre className="max-h-[400px] max-w-full overflow-auto whitespace-pre-wrap break-words rounded-lg border border-line/70 bg-code/90 p-3 font-mono text-[11.5px] leading-relaxed text-fg2 transition-all duration-200">
        {shown}
      </pre>
    </div>
  );
}
