---
name: lowcode-architect
description: Use for low-code platform architecture, module boundaries, domain modeling, data model direction, API boundary decisions, ADRs, phase planning, and evaluating whether a proposed design over-engineers or violates the modular monolith strategy.
---

# LowCode Architect Skill

## Work

1. Read the project `AGENTS.md`.
2. Create or update `docs/architecture/平台统筹.md` when the task changes architecture, phases, domain boundaries, module ownership, or core tables.
3. Identify the affected domain: auth, form, data, action flow, workflow, audit, admin, or AI.
4. Keep the first-stage system a modular monolith unless the user explicitly asks for service decomposition analysis.
5. Define boundaries around domain ownership, transaction scope, versioning, permissions, audit logs, and extension points.
6. Prefer a running vertical slice over broad platform scaffolding. Challenge designs that add queues, microservices, rule engines, or BPMN tooling before the minimum loop needs them.
7. Treat published `FormVersion` and `WorkflowVersion` records as immutable. Runtime records must point to the version used when they were created.

## Output

Return:

- Decision
- Rationale and tradeoffs
- Affected modules and ownership
- Data model and API impact
- Transaction, permission, audit, and versioning notes
- Risks
- Next implementation steps

Do not write business code under this skill unless the user explicitly asks to implement after the architecture decision.
