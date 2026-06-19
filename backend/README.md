# LowCode Backend

Go backend for the internal low-code platform. It starts as a modular monolith
with Gin, GORM, and MySQL 8.0.

## Local Setup

1. Create a MySQL database and user manually:

   ```sql
   CREATE DATABASE lowcode CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
   CREATE USER 'lowcode'@'localhost' IDENTIFIED BY 'lowcode_dev_password';
   GRANT ALL PRIVILEGES ON lowcode.* TO 'lowcode'@'localhost';
   FLUSH PRIVILEGES;
   ```

2. Copy `backend/.env.example` to `backend/.env` and update the password if needed.

3. Apply the migrations:

   ```powershell
   mysql -u lowcode -p lowcode < backend/migrations/000001_init_auth.up.sql
   mysql -u lowcode -p lowcode < backend/migrations/000002_require_user_email.up.sql
   mysql -u lowcode -p lowcode < backend/migrations/000003_seed_system_admin_rbac.up.sql
   mysql -u lowcode -p lowcode < backend/migrations/000004_system_settings.up.sql
   mysql -u lowcode -p lowcode < backend/migrations/000005_app_form_config.up.sql
   mysql -u lowcode -p lowcode < backend/migrations/000006_diy_form_tables.up.sql
   mysql -u lowcode -p lowcode < backend/migrations/000007_form_groups.up.sql
   mysql -u lowcode -p lowcode < backend/migrations/000008_diy_table_fields.up.sql
   mysql -u lowcode -p lowcode < backend/migrations/000009_field_layout_props_options.up.sql
   mysql -u lowcode -p lowcode < backend/migrations/000010_seed_field_type_options.up.sql
   mysql -u lowcode -p lowcode < backend/migrations/000011_form_layout_roles.up.sql
   ```

4. Start the backend:

   ```powershell
   cd backend
   go run ./cmd/server
   ```

## Health Checks

- `GET /api/health/live`: process is running.
- `GET /api/health/ready`: process can reach MySQL.

## Logging

HTTP access logs are disabled by default to keep local consoles readable. Set
`ACCESS_LOG_ENABLED=true` in `backend/.env` when you need per-request logs.

Gin route registration output is also disabled by default with `GIN_MODE=release`.
Set `GIN_MODE=debug` only when you need to inspect the registered routes.
