---
name: lowcode-frontend
description: Use for implementing or modifying the React TypeScript frontend of the low-code platform, including Vite setup, routing, layouts, form designer, form runtime, action flow designer, workflow screens, admin pages, API types, client state, validation, frontend tests, and styling conventions.
---

# LowCode Frontend Skill

## Work

1. Read `AGENTS.md` and `frontend/README.md` before frontend work.
2. Use the existing frontend stack: React, TypeScript, Vite, React Router, TanStack Query, Zustand, React Hook Form, Zod, and Ant Design or Arco Design.
3. Keep feature code under domain modules such as `auth`, `form-designer`, `form-runtime`, `action-flow`, `workflow`, and `admin`.
4. Keep generated API types and request clients in `shared/api`; avoid scattering raw fetch calls.
5. Separate form designer state from form runtime state. Runtime rendering must respect read-only mode, validation errors, field visibility, and field permissions.
6. Build dense operational screens, not marketing pages. Prefer tables, trees, drawers, modals, tabs, and predictable admin workflows.
7. Avoid temporary local state sprawl in complex designers. Centralize persistent designer state and derive view state when possible.
8. Add focused tests or interaction checks for permission-sensitive rendering, dynamic validation, publish flows, and workflow task transitions.
9. **Function Style**: Strictly prefer and utilize arrow functions (Arrow Functions) for all components and utility functions.
10. **Component Architecture**: Constantly identify and extract reusable UI logic into independent components. All extracted components must be placed within the `components/` directory.
11. **Emotion CSS Strategy**: Employ the "outer wrapper + inner class nesting" pattern. 
    * Use a Styled Component for the outermost root element (e.g., `[Name]Div` or `[Name]Wrapper`).
    * Use native `class` or `className` for all inner child elements.
    * Manage all child styles via Less/Sass-like nesting inside the root component's definition in `style.ts`.
    * *Exception*: Only create independent TypeScript style objects for highly complex or dynamic styles.
12. **Destructive Actions**: Any delete or remove operation must require a second confirmation step before calling the API. Prefer the existing UI library's confirmation modal for admin screens.
13. When browser verification requires a login, read the account list from the repository root `account.md` and use an appropriate listed account.

## Output

Return:

- Changed frontend files
- User workflow affected
- API contract assumptions
- Tests or build checks run
- Remaining UI risks
