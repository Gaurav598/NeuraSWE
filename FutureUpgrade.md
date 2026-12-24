# NeuraSWE — Future Roadmap

> Vision: Transform NeuraSWE from a reliable single-agent autonomous coding platform into a secure, enterprise-grade autonomous software engineering system capable of planning, implementing, reviewing, validating, and shipping changes across large-scale codebases.

---

## Already Implemented (Baseline)

The following hardening and developer-experience items are already live on this repository:
- Multi-provider LLM fallback chain + optional hedged racing (`Gemini`, `Groq`, `OpenRouter`, `Ollama`) with accurate serving-model tracking
- Workspace path confinement (`server/app/security/workspace.py`) blocking traversal and symlink escapes across both `LocalSandbox` and `DockerSandbox`
- Fail-closed PR patch safety gate (`server/app/github/safety.py`) blocking symlinks, credential files, and leaked secret patterns before push
- Automatic `structlog` secret scrubbing and credential redaction in git errors
- Tool permission model (`ToolPermission`), per-tool argument schema validation, and subfolder `pytest` detection
- Deterministic test result classification (`PASS`, `TEST_FAILURE`, `INFRASTRUCTURE_FAILURE`, `TIMEOUT`) and regression detection (`server/app/verification.py`)
- Fast run cancellation (`_run_cancellable`) for in-flight LLM and tool calls
- Safe RAG reindexing (embeds before wiping ChromaDB), temp clone cleanup, and startup recovery for stuck `INDEXING` repos
- Modern responsive dark UI with balanced `RunDetail` layout, `AgentActivity` cards, copyable diff viewer, live `/api/health` sidebar indicator, empty states, and branded SVG favicon
- Standalone local benchmark runner (`benchmarks/`) and 100-test backend `pytest` suite
- Windows PowerShell scripts (`scripts/build-sandbox.ps1`, `scripts/setup-ollama.ps1`), `.env.example`, and optional `docker-ollama` Compose profile

---

## Phase 1 — High Priority (Next Up)

### Persistent Patch Diff & Direct Submit UX
- Persist the captured diff on the `runs` table (Alembic migration) so `RunDetail` shows the diff even when the agent skips `git_diff` and calls `submit_solution` directly.
- Add full-history chart endpoints for `Analytics` (instead of relying on the last 10 runs in `stats.recent`).

### Authentication & Authorization
- OAuth2 (GitHub / Google) + JWT authentication
- Organization / workspace support
- Role-Based Access Control (RBAC)

### Human Approval Workflow (Optional Mode)
- Configurable review gate (`AWAITING_APPROVAL`) to inspect risk score, root cause, and patch diff before opening a PR
- Approve / Reject / Request regeneration actions from the dashboard

### AI Explainability
Structured fix summary on every PR and run detail page:
- Root cause & affected files
- Why the change was required
- Alternative approaches considered
- Verification summary & confidence score

### Frontend Testing Suite
- Add Vitest + React Testing Library for UI/component tests
- Add Playwright E2E smoke tests covering dashboard, run trigger, and live trace

---

## Phase 2 — Production Hardening & Scale

### Hardened Sandbox Isolation
- Eliminate `/var/run/docker.sock` mounting on `server`/`worker`
- Support Firecracker microVMs, E2B, Modal, or gVisor runtimes
- Network egress allowlisting, `cap_drop=["ALL"]`, `no-new-privileges`, and stricter CPU/RAM/disk quotas

### Rate Limiting & DoS Protection
- Per-user, per-repository, and per-API-key rate limits
- Concurrent agent run caps and webhook payload throttling

### Infrastructure Scaling
- Background queue for repository indexing (replace in-process `asyncio.create_task` in `repositories.py`)
- Managed vector store option (Qdrant / Pinecone / Weaviate) alongside local ChromaDB
- Managed PostgreSQL and Redis for horizontal worker scaling

### Observability & Audit Logs
- OpenTelemetry distributed tracing for LLM calls, indexing, and sandbox commands
- Prometheus metrics + Grafana dashboards
- Audit trail for shell commands, config changes, and PR approvals

### Secret Management
- Vault / cloud secrets manager integration
- Encrypted credentials in PostgreSQL + automated webhook secret rotation

---

## Phase 3 — Advanced AI Architecture

### True Multi-Agent Orchestration
`Planner Agent` → `Research Agent` → `Code Agent` → `Review Agent` → `Testing Agent` → `PR Agent`
- Specialized system prompts, scoped tool permissions per role, and shared structured trajectory state

### Human-in-the-Loop Clarification
- Allow the agent to pause mid-run and ask for clarification in the dashboard when an issue is ambiguous

### Long-Term Memory & Self-Healing Loops
- Persist coding conventions, reviewer feedback, and historical fix patterns per repository
- Bounded self-healing test-diagnosis-retry loop with automatic rollback on repeated regressions

---

## Phase 4 — Deep Code Intelligence

### Graph RAG & Semantic Repository Intelligence
- Combine vector search with AST call graphs, dependency graphs, and service/API maps
- Optional knowledge graph backing (Neo4j / Memgraph)

### LSP Integration
- Real-time diagnostics (syntax, type errors, undefined symbols) before running full test suites

### Multi-Repository Context
- Cross-repo context across frontend, backend, shared libraries, and infrastructure repos

---

## Phase 5 — Ecosystem & Research

### Project Management Integrations
- GitLab, Bitbucket, Linear, ClickUp, and Azure DevOps connectors feeding the unified `Run` pipeline

### Cost & Token Analytics
- Per-run, per-repo, and per-user token accounting, cost-per-fix tracking, and monthly budgets

### Adaptive Model Routing & Benchmarking
- Route issues to the cheapest/fastest capable model based on complexity, latency, and historical pass rate
- Expand `benchmarks/` into automated multi-model regression benchmarks (success rate, steps, latency, cost)

### Repository Health Analyzer & Plugins
- Scheduled background scans for flaky tests, dead code, security risks, and dependency drift
- Language/framework tool plugins (Python/FastAPI, TypeScript/React, Java/Spring Boot, Go)
