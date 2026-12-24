import { Fragment } from "react";
import type { Step, LiveStep } from "../../types";
import { ThinkStep } from "./ThinkStep";
import { ActStep } from "./ActStep";
import { ObserveStep } from "./ObserveStep";
import { StepConnector } from "./StepConnector";

/**
 * Renders a unified timeline from persisted steps (historical) merged with any
 * live events streamed over the socket. Live events that go beyond the persisted
 * set are appended so the user sees the agent working in real time.
 */
export function ReasoningTimeline({
  steps,
  live,
}: {
  steps: Step[];
  live: LiveStep[];
}) {
  const persistedMax = steps.length ? Math.max(...steps.map((s) => s.step_number)) : 0;

  // Live "think"/"act" events for steps not yet persisted (in-flight step).
  const inflight = live.filter(
    (e) => (e.step ?? 0) > persistedMax && (e.type === "think" || e.type === "act")
  );
  const latestSetup = [...live].reverse().find((e) => e.type === "setup" && e.observation);

  return (
    <div className="space-y-1.5">
      {steps.map((s, idx) => (
        <Fragment key={s.id}>
          {s.thought && <ThinkStep step={s.step_number} thought={s.thought} />}
          {s.tool_name && (
            <>
              <StepConnector />
              <ActStep tool={s.tool_name} args={s.tool_args} />
            </>
          )}
          {s.observation && (
            <>
              <StepConnector />
              <ObserveStep observation={s.observation} />
            </>
          )}
          {idx < steps.length - 1 && <StepConnector />}
        </Fragment>
      ))}

      {inflight.length > 0 && <StepConnector />}
      {inflight.map((e, i) => (
        <Fragment key={`live-${i}`}>
          {e.type === "think" && e.thought && <ThinkStep step={e.step} thought={e.thought} />}
          {e.type === "act" && e.tool && (
            <>
              <StepConnector />
              <ActStep tool={e.tool} args={e.args} />
            </>
          )}
        </Fragment>
      ))}

      {steps.length === 0 && inflight.length === 0 && (
        <div className="flex flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-line bg-code/60 px-6 py-12 text-center">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          </span>
          <div className="text-sm font-medium text-fg2">
            {latestSetup?.observation || "Waiting for the agent to start reasoning…"}
          </div>
          <div className="text-xs text-muted">
            Live setup, THINK, ACT, and OBSERVE events stream here automatically.
          </div>
        </div>
      )}
    </div>
  );
}
