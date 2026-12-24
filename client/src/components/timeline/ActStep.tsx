import { Wrench } from "lucide-react";

export function ActStep({ tool, args }: { tool: string; args?: Record<string, any> | null }) {
  return (
    <div className="animate-step-in min-w-0 rounded-xl border border-emerald-500/20 border-l-2 border-l-emerald-500 bg-emerald-500/[0.04] p-4 dark:border-emerald-400/20 dark:border-l-emerald-400 dark:bg-emerald-500/[0.05]">
      <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/12 ring-1 ring-emerald-500/20 dark:bg-emerald-500/15 dark:ring-emerald-400/25">
          <Wrench className="h-3.5 w-3.5" />
        </span>
        Act
        <span className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold normal-case text-emerald-800 dark:text-emerald-200">
          {tool}
        </span>
      </div>
      {args && Object.keys(args).length > 0 && (
        <pre className="mt-2 max-w-full overflow-auto rounded-lg border border-line bg-code p-3 font-mono text-xs leading-relaxed text-fg2">
          {JSON.stringify(args, null, 2)}
        </pre>
      )}
    </div>
  );
}
