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

- Read `低代码平台开发文档.md` before major design or implementation work.
- Prefer small vertical slices over broad unfinished scaffolding.
- Add or update tests when behavior changes.
- Before finishing, run the relevant build, lint, or test command when available.

## Output Rules

- For architecture tasks, output decisions, tradeoffs, module boundaries, and next implementation steps.
- For implementation tasks, summarize changed files and verification results.
- For reviews, list findings first, ordered by severity, with file and line references.