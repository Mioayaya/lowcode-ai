---
name: lowcode-frontend
description: Use for implementing or modifying the React TypeScript frontend of the low-code platform, including Vite setup, routing, layouts, form designer, form runtime, action flow designer, workflow screens, admin pages, API types, client state, validation, and frontend tests.
---

# LowCode Frontend Skill

## Work

1. Read `AGENTS.md`; read `低代码平台开发文档.md` when changing user-facing platform workflows.
2. Use the existing frontend stack: React, TypeScript, Vite, React Router, TanStack Query, Zustand, React Hook Form, Zod, and Ant Design or Arco Design.
3. Keep feature code under domain modules such as `auth`, `form-designer`, `form-runtime`, `action-flow`, `workflow`, and `admin`.
4. Keep generated API types and request clients in `shared/api`; avoid scattering raw fetch calls.
5. Separate form designer state from form runtime state. Runtime rendering must respect read-only mode, validation errors, field visibility, and field permissions.
6. Build dense operational screens, not marketing pages. Prefer tables, trees, drawers, modals, tabs, and predictable admin workflows.
7. Avoid temporary local state sprawl in complex designers. Centralize persistent designer state and derive view state when possible.
8. Add focused tests or interaction checks for permission-sensitive rendering, dynamic validation, publish flows, and workflow task transitions.

## Output

Return:

- Changed frontend files
- User workflow affected
- API contract assumptions
- Tests or build checks run
- Remaining UI risks
