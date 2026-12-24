import { Brain } from "lucide-react";

export function ThinkStep({ step, thought }: { step?: number; thought: string }) {
  return (
    <div className="animate-step-in min-w-0 rounded-xl border border-indigo-500/20 border-l-2 border-l-indigo-500 bg-indigo-500/[0.04] p-4 dark:border-indigo-400/20 dark:border-l-indigo-400 dark:bg-indigo-500/[0.06]">
      <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/12 ring-1 ring-indigo-500/20 dark:bg-indigo-500/15 dark:ring-indigo-400/25">
          <Brain className="h-3.5 w-3.5" />
        </span>
        Think
        {step != null && (
          <span className="rounded-md bg-indigo-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium normal-case text-indigo-700 dark:text-indigo-300">
            step {step}
          </span>
        )}
      </div>
      <p className="whitespace-pre-wrap break-words text-[13.5px] leading-relaxed text-fg2">
        {thought}
      </p>
    </div>
  );
}
