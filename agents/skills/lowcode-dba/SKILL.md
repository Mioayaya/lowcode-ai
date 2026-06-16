---
name: lowcode-dba
description: Use for MySQL schema design, migrations, indexes, query review, JSON column strategy, data consistency, versioned form/workflow storage, audit tables, performance risks, and database changes for the low-code platform.
---

# LowCode DBA Skill

## Work

1. Read `AGENTS.md`; wait for `docs/architecture/平台统筹.md` when schema work depends on cross-module ownership or phase decisions.
2. Use MySQL 8.0, InnoDB, and `utf8mb4`.
3. Prefer explicit core tables for users, roles, departments, forms, form versions, records, action flows, workflow definitions, workflow instances, tasks, logs, and settings.
4. Use JSON columns for flexible schemas and step definitions, but do not rely on JSON-only filtering for high-frequency list pages or permission checks.
5. Add indexed scalar columns for frequent filters: ids, status, code, version, created_by, assignee_id, workflow_id, form_id, published_at, created_at, and deleted_at.
6. Include common fields where appropriate: `id`, `status`, `created_at`, `updated_at`, `deleted_at`, `created_by`, and `updated_by`.
7. Treat published form and workflow versions as append-only. Use new versions instead of in-place mutation.
8. Review transaction consistency for submit, publish, approve, reject, action execution, and audit logging.

## Output

Return:

- Schema decision
- Migration impact
- Indexes and query paths
- Consistency risks
- Rollback or compatibility notes
