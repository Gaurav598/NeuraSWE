# NeuraSWE — Future Roadmap

> Vision: Transform NeuraSWE from a working single-loop autonomous coding platform into a secure, production-grade, multi-agent software engineering system capable of planning, implementing, critiquing, verifying, and shipping changes across large-scale codebases.

---

## Already Implemented (Baseline)

The following hardening, agent-reliability, and UX items are already built:
- Multi-provider LLM fallback chain + optional hedged racing (`Gemini`, `Groq`, `OpenRouter`, `Ollama`) with serving-model tracking and automatic JSON-mode 400 retry
- Defensive `response_parser.py` handling unescaped quotes, raw newlines, fenced JSON, and embedded action recovery
- Trajectory `total_steps` tracking preserved across context compaction (`maybe_compact()`)
- Workspace path confinement (`server/app/security/workspace.py`) blocking traversal and symlink escapes across `LocalSandbox` and `DockerSandbox`
- Fail-closed PR patch safety gate (`server/app/github/safety.py`) blocking symlinks, credential files, and leaked secret patterns before push
- Automatic `structlog` secret scrubbing and credential redaction in git errors
- Tool permission model (`ToolPermission`), per-tool argument schema validation, and subfolder `pytest` detection
- Deterministic test result classification (`PASS`, `TEST_FAILURE`, `INFRASTRUCTURE_FAILURE`, `TIMEOUT`) and regression detection (`server/app/verification.py`)
- Fast run cancellation (`_run_cancellable`) for in-flight LLM and tool calls
- Safe RAG reindexing (embeds before wiping ChromaDB), temp clone cleanup, repository deletion endpoint (with ChromaDB cleanup & active-run guard), and startup recovery for stuck `INDEXING` repos
- Real-time dashboard with live elapsed timer, live step counts, global Socket.IO feed, Light & Dark theme design system (PR #6), custom confirm modals & toasts, live `/api/health` badge, and branded SVG favicon
- Standalone local benchmark runner (`benchmarks/`), GitHub Actions CI (`.github/workflows/ci.yml`), and **109** passing backend `pytest` tests
- Proven end-to-end issue → fix → tests → branch → PR pipeline (`Gaurav598/NeuraSWE#5`, `Gaurav598/EventSphere-App#6`)

---

## Phase 1 — Concrete Fixes & High-Value Polish (Next Up)

### Fix `GrepTool` Brace-Glob Bug
- Replace `grep -PrnI --include='*.{ts,tsx,...}'` in `server/app/tools/shell_tools.py` (GNU `grep` does not expand `{...}` inside `--include`, causing false zero-match results) with repeated `--include` flags or `ripgrep` (`rg`) in the sandbox image.

### Clean Lockfiles & Faster Sandbox Startup
- Use `npm ci` when `package-lock.json` exists in `server/app/sandbox/manager.py` to avoid unrelated lockfile churn in generated PR diffs.
- Install dependencies across all matching monorepo sub-projects (instead of stopping at the first match) and introduce persistent dependency cache volumes to cut cold-start latency (currently ~90–140s).

### Persistent Patch Diff & Full-History Analytics
- Persist the captured `diff` on the `runs` table (Alembic migration) so `RunDetail` displays patches even when the agent calls `submit_solution` without a prior `git_diff` step.
- Add full-history analytics endpoints instead of truncating charts to the last 10 runs (`stats.recent`).

### True Per-Step LLM Telemetry
- Capture real provider `usage.prompt_tokens` / `usage.completion_tokens`, per-step serving provider/model, latency, and estimated cost-per-fix instead of input-only token estimates.

### Frontend Testing & CI Quality Gates
- Add ESLint, Vitest + React Testing Library for UI/component tests, and Playwright E2E smoke tests covering dashboard, run trigger, theme switch, and live trace.
- Keep fallback defaults and documentation aligned with currently active hosted models.

---

## Phase 2 — Production Hardening & Scale

### Authentication & Authorization
- OAuth2 (GitHub / Google) + JWT authentication across REST API and Socket.IO rooms
- Organization / workspace isolation and Role-Based Access Control (RBAC)

### Hardened Sandbox Isolation
- Remove `/var/run/docker.sock` mounting from `server` (keep solely on `worker`)
- Add `cap_drop=["ALL"]`, `no-new-privileges`, `pids_limit`, and egress network allowlisting (replacing unrestricted `network_mode="bridge"`)
- Support Firecracker microVMs, E2B, Modal, or gVisor runtimes for untrusted multi-tenant execution

### Rate Limiting, Queueing & Scaling
- Move repository indexing to the `arq` worker queue (replace in-process `asyncio.create_task` in `repositories.py`)
- Add per-user, per-repository, and per-API-key rate limits, webhook throttling, and concurrent run caps
- Support managed vector stores (Qdrant / Pinecone / Weaviate) alongside ChromaDB

### Observability, Audit Logs & Secrets
- OpenTelemetry distributed tracing for LLM calls, indexing, and sandbox commands
- Prometheus metrics + Grafana dashboards + Sentry error tracking
- Vault / cloud secrets manager integration, encrypted DB credentials, and automated key rotation

---

## Phase 3 — True Multi-Agent & Self-Healing Architecture

### True Multi-Agent Orchestration (Beyond Role Labels)
Replace the single ReAct loop (where UI role cards map from `tool_name`) with genuine cooperating agents:
`Planner Agent` → `Research Agent` → `Code Agent` → `Independent Reviewer (Critic)` → `Testing Agent` → `PR Agent`
- Specialized system prompts, scoped tool permissions per role, and structured state handoffs

### Human Approval Gate & Clarification Flow
- Optional `AWAITING_APPROVAL` mode to inspect risk score, root cause, and patch diff before opening a PR
- Mid-run clarification pauses when issue descriptions are ambiguous

### Self-Healing PR CI & Review Feedback Loop
- Listen to GitHub PR review comments and failing GitHub Actions CI checks
- Automatically iterate, fix failures, and push follow-up commits to the PR branch

### Long-Term Repository Memory
- Persist coding conventions, reviewer feedback, and historical fix patterns per repository

---

## Phase 4 — Deep Code Intelligence

### Hybrid RAG, Incremental Indexing & Repo Map
- Combine dense vector search with BM25 / exact symbol search
- Update ChromaDB incrementally from git SHA diffs instead of full wipe-and-re-embed
- Generate compact AST / tree-sitter repository maps & call graphs (optional Neo4j / Memgraph backing)

### LSP & Pre-PR Quality Hooks
- Real-time diagnostics (syntax, type errors, undefined symbols) before full test runs
- Automated pre-PR `ruff` / `eslint` / `tsc` verification

### Multi-Repository Context
- Cross-repo retrieval spanning frontend, backend, shared libraries, and infrastructure repos

---

## Phase 5 — Ecosystem, Benchmarking & Cost Optimization

### Real Multi-Language Benchmark Suite
- Expand `benchmarks/` beyond the single `python_off_by_one` fixture to 15–30 curated bugs across Python, TypeScript, Go, and Java
- Automated pass@1, latency, step-count, and cost-per-fix comparisons across Gemini, Groq, OpenRouter, and Ollama

### Adaptive Model Routing & Cost Analytics
- Route simple issues to fast/cheap models and hard issues to stronger reasoning models based on complexity & historical pass rate
- Per-run, per-repo, and per-user budgets with monthly spend tracking

### Ecosystem Integrations
- GitLab, Bitbucket, Linear, ClickUp, and Azure DevOps connectors feeding the unified `Run` pipeline
- Language/framework tool plugins (Python/FastAPI, TypeScript/React, Java/Spring Boot, Go)
