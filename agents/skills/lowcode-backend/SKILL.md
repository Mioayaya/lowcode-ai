---
name: lowcode-backend
description: Use for implementing or modifying the Go backend of the low-code platform, including Gin APIs, GORM repositories, services, migrations, middleware, auth, form/data/action/workflow modules, audit logs, transactions, idempotency, and backend tests.
---

# LowCode Backend Skill

## Work

1. Read `AGENTS.md`; wait for `docs/architecture/平台统筹.md` when cross-module architecture guidance is needed.
2. Keep code inside the modular monolith structure: `cmd/server`, `internal/app`, `internal/config`, `internal/middleware`, `internal/modules/*`, `pkg`, and `migrations`.
3. Implement by domain module first. Avoid cross-module imports that make ownership unclear.
4. For write APIs, define transaction boundaries explicitly. Include idempotency or duplicate-submit handling for actions, workflow transitions, and submissions.
5. Enforce authorization on the backend even when the frontend hides controls.
6. Record audit or execution logs for form publishing, record submission, action flow execution, workflow task changes, and permission changes.
7. Keep JSON fields flexible but pull frequently queried fields into indexed columns or supporting index tables.
8. Add focused tests for services, repositories, validators, and permission-sensitive handlers when behavior changes.
9. When adding or changing backend migrations for the local MySQL schema, execute the required migration SQL yourself when local database access is available, then verify the affected table or endpoint. If execution is impossible, state the exact blocker and the command that remains.

## Output

Return:

- Changed backend files
- API or migration impact
- Local migration execution and verification result
- Transaction and permission notes
- Tests run
- Remaining backend risks
