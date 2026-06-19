<p align="center">
  <img src="https://img.shields.io/badge/Go-1.26-00ADD8?style=flat-square&logo=go" alt="Go 1.26">
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react" alt="React 18.3">
  <img src="https://img.shields.io/badge/TypeScript-~6.0-3178C6?style=flat-square&logo=typescript" alt="TypeScript ~6.0">
  <img src="https://img.shields.io/badge/Vite-8.0-646CFF?style=flat-square&logo=vite" alt="Vite 8.0">
  <img src="https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat-square&logo=mysql" alt="MySQL 8.0">
  <img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="License">
</p>

<h1 align="center">LowCode Platform</h1>

<p align="center">
  <strong>Enterprise internal low-code platform</strong><br>
  Form modeling · Data entry · Action flows · Workflow approval<br>
  Granular RBAC · Audit logs · AI-assisted generation
</p>

---

## ✨ Features

| Category | Description | Status |
|----------|-------------|--------|
| **Form Modeling** | Visual form designer with drag-and-drop field layout, folder & directory tree | ✅ Beta |
| **Form Runtime** | Render published forms, validate inputs, read-only / edit modes, field-level permissions | 🟡 Planned |
| **Action Flows** | Visual workflow designer for form-triggered automation chains | 🟡 Planned |
| **Workflow Approval** | Multi-node approval workflows with versioning and immutability guarantees | 🟡 Planned |
| **RBAC** | Users, roles, permissions with admin management UI and backend enforcement | ✅ Beta |
| **System Admin** | Platform settings, app workspace management, cross-tab state sync | ✅ Beta |
| **Audit Logs** | Immutable operation audit trail for compliance | 🟡 Planned |
| **AI Generation** | OpenAI-assisted form & workflow generation (draft-only until confirmed) | 🟡 Planned |
| **Dark Mode** | System-following light/dark theme with Arco Design integration | ✅ Done |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Browser (SPA)                     │
│  React 18   ·   TypeScript   ·   Arco Design        │
│  Redux Toolkit   ·   React Router   ·   Emotion     │
│  react-dnd   ·   axios                                │
├────────────────────────┬────────────────────────────┤
│   Frontend (Vite)      │    Backend (Go)             │
│   http://localhost:5173 │    http://localhost:8080    │
│                         │                             │
│  Pages & Layouts        │  Gin HTTP Framework         │
│  API Client Layer       │  Middleware (CORS, JWT,     │
│  Redux Store (Auth,     │    RequestID, AccessLog)    │
│    Theme)               │                              │
│  Router (BrowserRouter) │  Modular Monolith            │
│  Shared Components      │    ├─ auth (RBAC + JWT)      │
│                         │    ├─ form (Apps, Fields)    │
│                         │    ├─ admin (Settings)       │
│                         │    ├─ action (planned)       │
│                         │    ├─ data (planned)         │
│                         │    ├─ workflow (planned)     │
│                         │    ├─ audit (planned)        │
│                         │    └─ ai (planned)           │
│                         │                              │
│                         │  GORM ORM                    │
└─────────────────────────┴─────────────────────────────┘
                            │
                    ┌───────┴───────┐
                    │   MySQL 8.0   │
                    │  InnoDB       │
                    │  utf8mb4      │
                    └───────────────┘
```

### Design Principles

- **Modular monolith first** — No microservices in early phases
- **Immutable published versions** — Forms and workflows are frozen once published
- **Backend-enforced authorization** — Frontend UX is convenience only; real gates are server-side
- **Draft-then-confirm for AI** — All AI-generated content stays draft until explicit user approval
- **Vertical slices** — Favor small, complete features over broad unfinished scaffolding

---

## 📂 Project Structure

```
LowCode/
├── frontend/                    # React SPA
│   ├── src/
│   │   ├── app/                 # React entry + global providers
│   │   ├── router/              # BrowserRouter config with guards
│   │   ├── store/               # Redux Toolkit (auth + theme slices)
│   │   │   └── slices/
│   │   ├── layouts/             # Front-office shell + admin shell
│   │   │   └── front-office/
│   │   ├── pages/               # 13 page-level route components
│   │   │   ├── home/            # Dashboard
│   │   │   ├── login/           # Auth pages
│   │   │   ├── admin/           # App workspace (dnd tree)
│   │   │   ├── app-runtime/     # Directory tree + form entry
│   │   │   └── placeholder/     # Route placeholders
│   │   ├── components/          # Reusable UI (sortable-tree, admin-header)
│   │   ├── shared/
│   │   │   ├── api/             # Axios client + typed API modules
│   │   │   └── styles/          # Emotion global reset + theme types
│   │   ├── types/               # Cross-module type definitions
│   │   └── constants/           # Theme tokens, layout constants
│   ├── vite.config.ts
│   └── package.json
│
├── backend/                     # Go API server
│   ├── cmd/server/main.go       # Entry point + graceful shutdown
│   ├── internal/
│   │   ├── app/                 # Application bootstrap, router assembly
│   │   ├── config/              # .env parsing, typed config structs
│   │   ├── middleware/          # CORS, JWT auth, RequestID, access log
│   │   ├── modules/
│   │   │   ├── auth/            # Users, roles, permissions, JWT
│   │   │   ├── form/            # Apps, folders, fields, layouts, views
│   │   │   ├── admin/           # System settings (key-value)
│   │   │   ├── action/          # [stub] Action-flow engine
│   │   │   ├── ai/              # [stub] AI-assisted generation
│   │   │   ├── audit/           # [stub] Audit logging
│   │   │   ├── data/            # [stub] Runtime form records
│   │   │   └── workflow/        # [stub] Workflow approval
│   │   └── response/            # Standard JSON envelope helpers
│   ├── migrations/              # 5 migration pairs (up.sql + down.sql)
│   ├── .env.example
│   └── go.mod
│
├── docs/                        # Documentation
│   ├── api/                     # API reference
│   ├── architecture/            # Architecture decisions
│   └── database/                # Database schema docs
├── scripts/                     # Dev automation (PowerShell)
├── package.json                 # Root workspace scripts
└── AGENTS.md                    # AI coding agent instructions
```

---

## 🚀 Quick Start

### Prerequisites

| Tool | Minimum Version |
|------|----------------|
| Node.js | >= 18 |
| Go | >= 1.26 |
| MySQL | 8.0 |
| Yarn | 1.22 |

### 1. Database Setup

```sql
CREATE DATABASE lowcode CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE USER 'lowcode'@'localhost' IDENTIFIED BY 'lowcode_dev_password';
GRANT ALL PRIVILEGES ON lowcode.* TO 'lowcode'@'localhost';
FLUSH PRIVILEGES;
```

Apply migrations:

```powershell
mysql -u lowcode -p lowcode < backend/migrations/000001_init_auth.up.sql
mysql -u lowcode -p lowcode < backend/migrations/000002_require_user_email.up.sql
mysql -u lowcode -p lowcode < backend/migrations/000003_seed_system_admin_rbac.up.sql
mysql -u lowcode -p lowcode < backend/migrations/000004_system_settings.up.sql
mysql -u lowcode -p lowcode < backend/migrations/000005_app_form_config.up.sql
```

### 2. Start Backend

```powershell
cd backend
copy .env.example .env      # Edit DB password / JWT secret as needed
go run ./cmd/server
```

Backend starts at `http://localhost:8080`

### 3. Start Frontend

```powershell
cd frontend
yarn install
yarn dev
```

Frontend starts at `http://localhost:5173`

### 4. One-Command Start (Root)

```powershell
yarn dev
```

This PowerShell script starts MySQL (if Windows), then launches frontend and backend in parallel, printing live logs from both.

---

## 🔐 Default Accounts

| Role | Username | Password | Permissions |
|------|----------|----------|-------------|
| System Admin | `admin` | `password123` | `system:admin:all` (full access) |

> Change the default password after first login via `/reset-password`.

---

## 📡 API Overview

| Module | Prefix | Endpoints |
|--------|--------|-----------|
| **Health** | `/api/health` | `GET /live` (liveness), `GET /ready` (readiness) |
| **Auth** | `/api/auth` | Register, Login, ResetPassword, Profile, Permissions |
| **RBAC Admin** | `/admin/auth` | CRUD for Users, Roles, Permissions, role-permission assignment |
| **Form Admin** | `/api/admin/apps` | CRUD for Apps, Folders, Directories, Forms, Fields, Layouts, Views |
| **System Settings** | `/api/admin` | `GET/PUT /settings`, `GET/PUT /settings/:key` |

Documentation: [`docs/api/`](./docs/api/)

---

## 📊 Database Schema

| Migration | Tables |
|-----------|--------|
| `000001` | `users`, `roles`, `permissions`, `user_roles`, `role_permissions` |
| `000002` | Backfill + enforce `users.email NOT NULL` |
| `000003` | Seed system admin permissions, role, and user-role assignment |
| `000004` | `system_settings` key-value table |
| `000005` | `apps`, `app_folders`, `app_directories`, `forms`, `form_fields`, `form_layouts`, `form_views` |

Documentation: [`docs/database/`](./docs/database/)

---

## 🧩 Tech Stack Detail

### Frontend

| Category | Library |
|----------|---------|
| Framework | React 18.3 |
| Language | TypeScript ~6.0 (ES2023, strict mode) |
| Build | Vite 8.0 |
| UI Components | Arco Design 2.66 |
| Styling | Emotion 11 (`@emotion/react` + `@emotion/styled`) |
| State | Redux Toolkit 2.12 + React Redux 9 |
| Routing | React Router DOM 7 (`createBrowserRouter`) |
| HTTP | Axios 1.13 |
| Drag & Drop | react-dnd 16 + HTML5 backend |

### Backend

| Category | Library |
|----------|---------|
| Language | Go 1.26 |
| HTTP Router | Gin 1.11 |
| ORM | GORM 1.31 + MySQL driver |
| Auth | Custom JWT (HS256) + bcrypt |
| Logging | `log/slog` (structured) |

---

## 🔧 Development

### Available Scripts

```bash
# Root
yarn dev               # Start frontend + backend together
yarn dev:frontend      # Start frontend only
yarn dev:backend       # Start backend only (PowerShell)

# Frontend
cd frontend && yarn dev      # Vite dev server
cd frontend && yarn build    # TypeScript check + Vite build
cd frontend && yarn preview  # Preview production build

# Backend
cd backend && go run ./cmd/server
```

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `APP_ENV` | `development` | Application environment |
| `HTTP_ADDR` | `:8080` | HTTP listen address |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,...` | Allowed CORS origins |
| `DB_HOST` | `localhost` | MySQL host |
| `DB_PORT` | `3306` | MySQL port |
| `DB_USER` | `lowcode` | MySQL user |
| `DB_PASSWORD` | `lowcode_dev_password` | MySQL password |
| `DB_NAME` | `lowcode` | MySQL database |
| `JWT_SECRET` | — | JWT signing secret (change in production!) |
| `JWT_EXPIRATION_MINUTES` | `120` | Token lifetime |
| `ACCESS_LOG_ENABLED` | `false` | Enable per-request access logs |

Full list: [`backend/.env.example`](./backend/.env.example)

### Code Style

- **Indent**: 2 spaces (frontend), tabs (backend/Go via `gofmt`)
- **Strings**: Double quotes
- **Semicolons**: Required (TS), none (Go)
- **Imports**: Verbatim module syntax (TS), standard Go grouping
- **Naming**: `Mio` prefix for custom components, `I` prefix for interfaces, `XxxType` for type aliases

---

## 🗺 Roadmap

- [x] Auth system (register, login, JWT, RBAC)
- [x] App workspace (create/manage apps, folders, directories)
- [x] Form modeling (form CRUD, field definitions, layouts, views)
- [x] Admin panel (user/role/permission management, system settings)
- [ ] Form runtime (render published forms, validate, submit data)
- [ ] Action-flow designer and execution engine
- [ ] Workflow approval with multi-node support
- [ ] Audit logging with immutable trail
- [ ] AI-assisted form and workflow generation

---

## 📖 Documentation

| Document | Description |
|----------|-------------|
| [Frontend README](./frontend/README.md) | Frontend architecture, component conventions, style guide |
| [Backend README](./backend/README.md) | Backend setup, health checks, logging |
| [Architecture Decisions](./docs/architecture/平台统筹.md) | Cross-module architecture source of truth |
| [Auth API](./docs/api/auth.md) | Auth module API reference |
| [App/Form API](./docs/api/app-form/) | App & form module API reference |
| [Auth DB Schema](./docs/database/auth基础表.md) | Auth database schema |
| [App/Form DB Schema](./docs/database/app_form基础表.md) | App & form database schema |

---

## 📄 License

MIT
