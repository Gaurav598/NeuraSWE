import { Fragment, type ComponentType } from "react";
import {
  Bot,
  CheckCircle2,
  CircleDashed,
  Compass,
  Code2,
  FlaskConical,
  GitPullRequest,
  Loader2,
  Search,
  ShieldCheck,
} from "lucide-react";
import type { LiveStep, RunStatus, Step } from "../types";
import { SpotlightCard } from "./SpotlightCard";

const AGENTS: { name: string; role: string; icon: ComponentType<{ className?: string }> }[] = [
  { name: "Planner", role: "Strategy", icon: Compass },
  { name: "Researcher", role: "Explore", icon: Search },
  { name: "Coder", role: "Implement", icon: Code2 },
  { name: "Tester", role: "Verify", icon: FlaskConical },
  { name: "Reviewer", role: "Inspect", icon: ShieldCheck },
  { name: "PR Agent", role: "Publish", icon: GitPullRequest },
];

type AgentState = {
  name: string;
  role: string;
  icon: ComponentType<{ className?: string }>;
  status: "waiting" | "executing" | "complete";
  detail: string;
};

export function AgentActivity({
  steps,
  live,
  runStatus,
  hasPr,
}: {
  steps: Step[];
  live: LiveStep[];
  runStatus?: RunStatus;
  hasPr?: boolean;
}) {
  const states = buildAgentStates(steps, live, runStatus, hasPr);
  const completedCount = states.filter((s) => s.status === "complete").length;
  const activeCount = states.filter((s) => s.status === "executing").length;

  return (
    <SpotlightCard className="p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-sky-500/25 bg-sky-500/10 text-accentFg">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-fg">Multi-agent pipeline</h3>
            <p className="text-[11px] text-muted">
              Role transitions across planning, edits, verification & publishing
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-medium">
          {activeCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/35 bg-sky-500/15 px-2.5 py-0.5 text-sky-700 dark:text-sky-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
              {activeCount} active
            </span>
          )}
          <span className="rounded-full border border-line bg-surface2/80 px-2.5 py-0.5 font-mono text-fg2 tabular-nums">
            {completedCount}/{AGENTS.length} done
          </span>
        </div>
      </div>

      {/* Animated energy-beam horizontal stage stepper */}
      <div className="mb-4 hidden items-center rounded-xl border border-line/80 bg-code/85 px-4 py-3 sm:flex">
        {states.map((agent, idx) => {
          const done = agent.status === "complete";
          const running = agent.status === "executing";
          const nextActive = idx < states.length - 1 && states[idx + 1].status !== "waiting";
          return (
            <Fragment key={agent.name}>
              <div className="flex shrink-0 items-center gap-1.5">
                <span
                  className={`relative flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-semibold transition-all duration-300 ${
                    done
                      ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-600 shadow-[0_0_12px_rgba(16,185,129,0.28)] dark:text-emerald-400"
                      : running
                        ? "border-sky-400/60 bg-sky-500/20 text-sky-600 shadow-[0_0_16px_rgba(56,189,248,0.45)] dark:text-sky-300"
                        : "border-line bg-surface text-subtle"
                  }`}
                >
                  {running && (
                    <span className="absolute inset-0 animate-ping rounded-full bg-sky-400/35" />
                  )}
                  {done ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : running ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    idx + 1
                  )}
                </span>
                <span
                  className={`text-[11px] font-medium transition-colors ${
                    done ? "text-fg" : running ? "text-accentFg" : "text-muted"
                  }`}
                >
                  {agent.name}
                </span>
              </div>
              {idx < states.length - 1 && (
                <div className="mx-2 h-[2px] flex-1 overflow-hidden rounded-full bg-line">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      done && nextActive
                        ? "beam-track w-full bg-gradient-to-r from-emerald-500/75 to-sky-400/75"
                        : done
                          ? "w-1/2 bg-sky-400/60"
                          : "w-0"
                    }`}
                  />
                </div>
              )}
            </Fragment>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 2xl:grid-cols-3">
        {states.map((agent, idx) => {
          const Icon = agent.icon;
          const cardStyle =
            agent.status === "executing"
              ? "border-sky-400/45 bg-sky-500/[0.08] shadow-glow"
              : agent.status === "complete"
                ? "border-emerald-500/25 bg-emerald-500/[0.04] hover:border-emerald-400/45"
                : "border-line/70 bg-code/60";
          const iconStyle =
            agent.status === "executing"
              ? "bg-sky-500/20 text-accentFg"
              : agent.status === "complete"
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : "bg-surface2 text-subtle";
          const statusLabel =
            agent.status === "executing"
              ? "text-accentFg"
              : agent.status === "complete"
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-subtle";

          return (
            <div
              key={agent.name}
              style={{ ["--stagger-delay" as any]: `${idx * 45}ms` }}
              className={`stagger-in min-w-0 overflow-hidden rounded-xl border p-3.5 transition-all duration-200 hover:-translate-y-[1px] ${cardStyle}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconStyle}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-semibold text-fg">
                      {agent.name}
                    </div>
                    <div className="truncate text-[10px] font-medium uppercase tracking-wider text-muted">
                      {agent.role}
                    </div>
                  </div>
                </div>
                <StatusIcon status={agent.status} />
              </div>

              <div className={`mt-2.5 text-[11px] font-semibold capitalize ${statusLabel}`}>
                {agent.status}
              </div>
              <p className="mt-1 line-clamp-2 min-h-[2rem] break-words text-xs leading-relaxed text-muted">
                {agent.detail}
              </p>
            </div>
          );
        })}
      </div>
    </SpotlightCard>
  );
}

function buildAgentStates(
  steps: Step[],
  live: LiveStep[],
  runStatus?: RunStatus,
  hasPr?: boolean
): AgentState[] {
  const states = new Map<string, AgentState>(
    AGENTS.map((a) => [
      a.name,
      { ...a, status: "waiting", detail: "Waiting for assigned work." },
    ])
  );
  const completedFromSteps = new Set<string>();

  for (const step of steps) {
    const name = step.agent_name || agentForTool(step.tool_name);
    const state = states.get(name);
    if (!state) continue;
    state.status = "complete";
    state.detail = detailForStep(step);
    completedFromSteps.add(name);
  }

  for (const event of live) {
    const name = event.agent_name || agentForTool(event.tool);
    const state = states.get(name);
    if (!state) continue;
    if (
      event.type === "observe" ||
      event.type === "done" ||
      (event.type === "setup" && event.status === "complete")
    ) {
      state.status = "complete";
    } else {
      state.status = "executing";
    }
    state.detail = detailForEvent(event);
  }

  const planner = states.get("Planner");
  if (planner && steps.length > 0 && planner.status === "waiting") {
    planner.status = "complete";
    planner.detail = "Sandbox ready — reasoning started.";
  }

  if (runStatus === "SOLVED") {
    const solvedDefaults: Record<string, string> = {
      Planner: "Issue analyzed and plan completed.",
      Researcher: "Relevant codebase context inspected.",
      Coder: "Code changes implemented.",
      Tester: "Tests verified during submission.",
      Reviewer: "Diff validated before PR creation.",
      "PR Agent": hasPr ? "Pull request created." : "Solution submitted.",
    };
    for (const [name, fallbackDetail] of Object.entries(solvedDefaults)) {
      const state = states.get(name);
      if (!state) continue;
      if (state.status !== "complete") {
        state.status = "complete";
        state.detail = fallbackDetail;
      } else if (name === "PR Agent" && hasPr && state.detail === "submit solution completed.") {
        state.detail = "Pull request created.";
      }
    }
  } else if (runStatus === "FAILED" || runStatus === "TIMEOUT") {
    for (const state of states.values()) {
      if (state.status === "executing") {
        if (completedFromSteps.has(state.name)) {
          state.status = "complete";
        } else {
          state.status = "waiting";
          state.detail = "Stopped before completion.";
        }
      }
    }
  }

  return AGENTS.map((a) => states.get(a.name)!);
}

function StatusIcon({ status }: { status: AgentState["status"] }) {
  if (status === "complete") {
    return <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />;
  }
  if (status === "executing") {
    return <Loader2 className="h-4 w-4 shrink-0 animate-spin text-accentFg" />;
  }
  return <CircleDashed className="h-4 w-4 shrink-0 text-subtle" />;
}

function sanitizeDetail(text: string | null | undefined, fallback: string): string {
  const trimmed = (text || "").trim();
  if (!trimmed) return fallback;
  if (
    trimmed.startsWith("{") ||
    trimmed.startsWith("```") ||
    trimmed.startsWith("Could not parse an ACTION")
  ) {
    return fallback;
  }
  return trimmed;
}

function detailForStep(step: Step): string {
  if (step.tool_name) return `${labelForTool(step.tool_name)} completed.`;
  return sanitizeDetail(step.thought, "Strategy & next step planned.");
}

function detailForEvent(event: LiveStep): string {
  if (event.type === "think") {
    return sanitizeDetail(event.thought, "Thinking through the next action.");
  }
  if (event.type === "act" && event.tool) return `${labelForTool(event.tool)} in progress.`;
  if (event.type === "creating_pr") return "Creating pull request.";
  if (event.type === "done") return sanitizeDetail(event.observation, "Done.");
  if (event.type === "setup") {
    return sanitizeDetail(event.observation, "Preparing sandbox and baseline tests.");
  }
  if (event.type === "observe" && event.tool) return `${labelForTool(event.tool)} completed.`;
  return sanitizeDetail(event.observation, "Working.");
}

function agentForTool(tool?: string | null): string {
  if (!tool) return "Planner";
  if (["search_code", "grep", "read_file", "list_directory"].includes(tool)) return "Researcher";
  if (["edit_file", "create_file", "run_command"].includes(tool)) return "Coder";
  if (tool === "run_tests") return "Tester";
  if (tool === "git_diff") return "Reviewer";
  if (tool === "submit_solution") return "PR Agent";
  return "Planner";
}

function labelForTool(tool: string): string {
  return tool.replace(/_/g, " ");
}
