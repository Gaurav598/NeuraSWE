import { useState } from "react";
import { ChevronDown, ChevronsDownUp, ChevronsUpDown, Loader2 } from "lucide-react";
import type { Step, LiveStep } from "../../types";
import { ThinkStep } from "./ThinkStep";
import { ActStep } from "./ActStep";
import { ObserveStep } from "./ObserveStep";

/**
 * Numbered vertical-rail reasoning trace with buttery CSS-grid accordions
 * and live in-flight streaming step nodes.
 */
export function ReasoningTimeline({
  steps,
  live,
}: {
  steps: Step[];
  live: LiveStep[];
}) {
  const [collapsedSteps, setCollapsedSteps] = useState<Record<string, boolean>>({});
  const persistedMax = steps.length ? Math.max(...steps.map((s) => s.step_number)) : 0;

  const inflight = live.filter(
    (e) => (e.step ?? 0) > persistedMax && (e.type === "think" || e.type === "act")
  );
  const latestSetup = [...live].reverse().find((e) => e.type === "setup" && e.observation);

  const allCollapsed =
    steps.length > 0 && steps.every((step) => Boolean(collapsedSteps[step.id]));

  function toggleAll() {
    if (allCollapsed) {
      setCollapsedSteps({});
    } else {
      const next: Record<string, boolean> = {};
      for (const s of steps) next[s.id] = true;
      setCollapsedSteps(next);
    }
  }

  function toggleStep(id: string) {
    setCollapsedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  if (steps.length === 0 && inflight.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line bg-code/60 px-6 py-14 text-center">
        <span className="relative flex h-3 w-3">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400 opacity-75" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-gradient-to-tr from-sky-400 to-emerald-400" />
        </span>
        <div className="text-sm font-semibold text-fg">
          {latestSetup?.observation || "Waiting for the agent to start reasoning…"}
        </div>
        <div className="text-xs text-muted">
          Live setup, THINK, ACT, and OBSERVE events stream here automatically.
        </div>
      </div>
    );
  }

  const inflightByStep = new Map<
    number,
    { thought?: string; tool?: string; args?: Record<string, any> | null }
  >();
  for (const e of inflight) {
    const num = e.step ?? persistedMax + 1;
    const cur = inflightByStep.get(num) ?? {};
    if (e.type === "think" && e.thought) cur.thought = e.thought;
    if (e.type === "act" && e.tool) {
      cur.tool = e.tool;
      cur.args = e.args;
    }
    inflightByStep.set(num, cur);
  }

  return (
    <div className="space-y-3">
      {steps.length > 1 && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={toggleAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/75 px-2.5 py-1 text-[11px] font-medium text-muted transition hover:border-accent/40 hover:text-fg"
          >
            {allCollapsed ? (
              <>
                <ChevronsUpDown className="h-3 w-3" /> Expand all
              </>
            ) : (
              <>
                <ChevronsDownUp className="h-3 w-3" /> Collapse all
              </>
            )}
          </button>
        </div>
      )}

      <div className="relative space-y-3 before:absolute before:bottom-4 before:left-[15px] before:top-4 before:w-px before:bg-gradient-to-b before:from-sky-500/40 before:via-line before:to-emerald-500/40">
        {steps.map((s, idx) => {
          const isCollapsed = Boolean(collapsedSteps[s.id]);
          const stepNum = String(s.step_number).padStart(2, "0");
          const toolLabel = s.tool_name ? s.tool_name.replace(/_/g, " ") : "reasoning";
          const durationSec =
            s.duration_ms != null && s.duration_ms > 0
              ? `${(s.duration_ms / 1000).toFixed(1)}s`
              : null;

          return (
            <div
              key={s.id}
              style={{ ["--stagger-delay" as any]: `${Math.min(idx * 30, 240)}ms` }}
              className="stagger-in relative pl-10"
            >
              <div className="absolute left-0 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface font-mono text-[11px] font-semibold text-accentFg shadow-sm">
                {stepNum}
              </div>

              <div className="overflow-hidden rounded-xl border border-line bg-surface/80 backdrop-blur-md transition duration-150 hover:border-lineStrong">
                <button
                  type="button"
                  aria-expanded={!isCollapsed}
                  onClick={() => toggleStep(s.id)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition hover:bg-surface2/55"
                >
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    {s.agent_name && (
                      <span className="text-xs font-semibold text-fg">{s.agent_name}</span>
                    )}
                    <span className="rounded-md border border-line bg-code px-2 py-0.5 font-mono text-[11px] font-medium text-fg2">
                      {toolLabel}
                    </span>
                    {isCollapsed && s.thought && (
                      <span className="hidden max-w-md truncate text-xs text-muted sm:inline">
                        {s.thought}
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2 text-[11px] text-muted">
                    {durationSec && (
                      <span className="font-mono tabular-nums">{durationSec}</span>
                    )}
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        isCollapsed ? "-rotate-90" : "rotate-0"
                      }`}
                    />
                  </div>
                </button>

                <div className="accordion-panel" data-open={!isCollapsed}>
                  <div className="accordion-inner">
                    <div className="space-y-2.5 border-t border-line/70 bg-code/40 p-3.5">
                      {s.thought && <ThinkStep thought={s.thought} />}
                      {s.tool_name && <ActStep tool={s.tool_name} args={s.tool_args} />}
                      {s.observation && <ObserveStep observation={s.observation} />}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {Array.from(inflightByStep.entries()).map(([num, data]) => (
          <div key={`live-${num}`} className="animate-step-in relative pl-10">
            <div className="absolute left-0 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-sky-400/50 bg-sky-500/15 text-accentFg shadow-[0_0_14px_rgba(56,189,248,0.35)]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            </div>
            <div className="overflow-hidden rounded-xl border border-sky-400/40 bg-surface/85 shadow-glow backdrop-blur-md">
              <div className="flex items-center justify-between gap-2 border-b border-line/70 px-4 py-2.5">
                <span className="font-mono text-xs font-semibold text-accentFg">
                  Step {String(num).padStart(2, "0")} · in progress
                </span>
                {data.tool && (
                  <span className="rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    {data.tool}
                  </span>
                )}
              </div>
              <div className="space-y-2.5 bg-code/35 p-3.5">
                {data.thought && <ThinkStep thought={data.thought} />}
                {data.tool && <ActStep tool={data.tool} args={data.args} />}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
