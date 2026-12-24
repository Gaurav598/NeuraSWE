import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, ChevronDown, ChevronRight } from "lucide-react";

export function ObserveStep({ observation }: { observation: string }) {
  const long = observation.length > 420;
  const [open, setOpen] = useState(!long);
  const shown = open ? observation : observation.slice(0, 420) + " …";

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-w-0 rounded-xl border border-line/80 bg-ink/60 p-4"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-panel2 ring-1 ring-line">
            <Eye className="h-3.5 w-3.5" />
          </span>
          Observe
        </div>
        {long && (
          <button
            onClick={() => setOpen(!open)}
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-panel2/80 px-2 py-0.5 text-[11px] font-medium text-slate-400 transition hover:text-slate-200"
          >
            {open ? (
              <>
                <ChevronDown className="h-3 w-3" /> Collapse
              </>
            ) : (
              <>
                <ChevronRight className="h-3 w-3" /> Expand ({observation.length.toLocaleString()} chars)
              </>
            )}
          </button>
        )}
      </div>
      <pre className="max-h-[420px] max-w-full overflow-auto whitespace-pre-wrap break-words rounded-lg bg-panel/70 p-3 font-mono text-xs leading-relaxed text-slate-300">
        {shown}
      </pre>
    </motion.div>
  );
}
