import { Brain } from "lucide-react";

export function ThinkStep({ step, thought }: { step?: number; thought: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-sky-500/20 border-l-2 border-l-sky-500 bg-sky-500/[0.045] p-3.5 dark:border-sky-400/20 dark:border-l-sky-400 dark:bg-sky-500/[0.06]">
      <div className="mb-1.5 flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300">
        <Brain className="h-3.5 w-3.5" />
        Think
        {step != null && (
          <span className="rounded bg-sky-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium normal-case">
            step {step}
          </span>
        )}
      </div>
      <p className="whitespace-pre-wrap break-words text-[13px] leading-relaxed text-fg2">
        {thought}
      </p>
    </div>
  );
}
