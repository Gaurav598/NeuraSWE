import { motion } from "framer-motion";
import { Brain } from "lucide-react";

export function ThinkStep({ step, thought }: { step?: number; thought: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-w-0 rounded-xl border border-blue-500/25 bg-blue-500/[0.06] p-4"
    >
      <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-blue-300">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-500/15 ring-1 ring-blue-500/25">
          <Brain className="h-3.5 w-3.5" />
        </span>
        Think
        {step != null && (
          <span className="rounded-md bg-blue-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium normal-case text-blue-300/80">
            step {step}
          </span>
        )}
      </div>
      <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-200">
        {thought}
      </p>
    </motion.div>
  );
}
