import type { ComponentType } from "react";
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
  const progressPct = Math.round((completedCount / AGENTS.length) * 100);

  return (
    <div className="surface-card p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-300">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-fg">Multi-agent activity</h3>
            <p className="text-[11px] text-muted">
              Live role transitions across the ReAct loop
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-medium">
          {activeCount > 0 && (
            <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-indigo-700 dark:text-indigo-300">
              {activeCount} active
            </span>
          )}
          <span className="rounded-full border border-line bg-surface2 px-2.5 py-0.5 text-fg2 tabular-nums">
            {completedCount}/{AGENTS.length} done
          </span>
        </div>
      </div>

      {/* Pipeline progress track */}
      <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-surface2">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            runStatus === "SOLVED"
              ? "bg-emerald-500"
              : runStatus === "FAILED"
                ? "bg-rose-500"
                : runStatus === "TIMEOUT"
                  ? "bg-amber-500"
                  : "bg-indigo-500"
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3">
        {states.map((agent) => {
          const Icon = agent.icon;
          const cardStyle =
            agent.status === "executing"
              ? "border-indigo-500/40 bg-indigo-500/[0.06] shadow-glow dark:border-indigo-400/40 dark:bg-indigo-500/[0.08]"
              : agent.status === "complete"
                ? "border-emerald-500/30 bg-emerald-500/[0.04] dark:border-emerald-500/25 dark:bg-emerald-500/[0.05]"
                : "border-line/80 bg-code/70";
          const iconStyle =
            agent.status === "executing"
              ? "bg-indigo-500/15 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300"
              : agent.status === "complete"
                ? "bg-emerald-500/15 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300"
                : "bg-surface2 text-subtle";
          const statusLabel =
            agent.status === "executing"
              ? "text-indigo-600 dark:text-indigo-300"
              : agent.status === "complete"
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-muted";

          return (
            <div
              key={agent.name}
              className={`min-w-0 overflow-hidden rounded-xl border p-3.5 transition-all duration-150 ${cardStyle}`}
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
    </div>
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
    return <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />;
  }
  if (status === "executing") {
    return (
      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-indigo-600 dark:text-indigo-300" />
    );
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
