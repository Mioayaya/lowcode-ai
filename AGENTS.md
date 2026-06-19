# LowCode Project Instructions

## Project Goal

Build an internal low-code platform with form modeling, data entry, action flows, workflow approval, permissions, audit logs, and later OpenAI-assisted generation.

## Stack

- Frontend: React, TypeScript, Vite, React Router, TanStack Query, Zustand, Ant Design or Arco Design.
- Backend: Go, Gin, GORM, MySQL 8.0.
- Database: MySQL 8.0, InnoDB, utf8mb4.

## Architecture Rules

- Use a modular monolith first. Do not split into microservices in early phases.
- Backend modules live under `internal/modules`.
- Runtime form data must reference published form versions.
- Published form and workflow versions are immutable.
- Permission checks must be enforced on the backend.
- AI-generated content must remain draft until user confirmation.

## Work Rules

- Treat `低代码平台开发文档.md` as historical background only; skills should not require reading it before work.
- Use `docs/architecture/平台统筹.md` as the architecture source of truth after the architect skill creates it.
- If `docs/architecture/平台统筹.md` does not exist and the task depends on cross-module architecture decisions, ask the architect skill to create or update it first.
- Prefer small vertical slices over broad unfinished scaffolding.
- Add or update tests when behavior changes.
- Before finishing, run the relevant build, lint, or test command when available.

## Output Rules

- For architecture tasks, output decisions, tradeoffs, module boundaries, and next implementation steps.
- For implementation tasks, summarize changed files and verification results.
- For reviews, list findings first, ordered by severity, with file and line references.

<!-- CODEGRAPH_START -->
## CodeGraph

In repositories indexed by CodeGraph (a `.codegraph/` directory exists at the repo root), reach for it BEFORE grep/find or reading files when you need to understand or locate code:

- **MCP tools** (when available): `codegraph_explore` answers most code questions in one call — the relevant symbols' verbatim source plus the call paths between them. `codegraph_node` returns one symbol's source + callers, or reads a whole file with line numbers. If the tools are listed but deferred, load them by name via tool search.
- **Shell** (always works): `codegraph explore "<symbol names or question>"` and `codegraph node <symbol-or-file>` print the same output.

If there is no `.codegraph/` directory, skip CodeGraph entirely — indexing is the user's decision.
<!-- CODEGRAPH_END -->
