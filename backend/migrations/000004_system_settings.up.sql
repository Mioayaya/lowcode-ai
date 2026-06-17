CREATE TABLE IF NOT EXISTS system_settings (
  `key` VARCHAR(128) NOT NULL,
  `value` TEXT NOT NULL,
  `description` VARCHAR(512) NOT NULL DEFAULT '',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO system_settings (`key`, `value`, `description`)
VALUES (
  'auth.default_user_password',
  'password123',
  'Default password used when creating users and resetting other users in admin console.'
)
ON DUPLICATE KEY UPDATE
  value = VALUES(value),
  description = VALUES(description);
