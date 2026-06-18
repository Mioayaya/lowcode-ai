# Backend Modules

The backend starts as a modular monolith. Keep domain code under these module
folders and expose behavior through application services and DTOs instead of
cross-module table access.

- `auth`: users, roles, permissions, login, and current-user context.
- `form`: applications, application directories, form configuration, fields, layouts, views, drafts, published immutable versions, schema validation, and field permissions.
- `data`: runtime form records, record drafts, submission, server-side validation, and query indexes.
- `action`: action-flow drafts, published immutable versions, execution, logs, and idempotency.
- `workflow`: workflow definitions, versions, instances, tasks, and approval logs.
- `audit`: operation audit logs and query views.
- `admin`: platform settings, dictionaries, and platform-level configuration.
- `ai`: AI-assisted draft generation; generated content stays draft until user confirmation.
