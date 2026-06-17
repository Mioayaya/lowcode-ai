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
   ```

4. Start the backend:

   ```powershell
   cd backend
   go run ./cmd/server
   ```

## Health Checks

- `GET /api/health/live`: process is running.
- `GET /api/health/ready`: process can reach MySQL.
