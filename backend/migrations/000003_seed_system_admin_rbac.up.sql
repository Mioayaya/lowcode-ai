INSERT INTO permissions (
  code,
  name,
  module,
  resource,
  `action`,
  description,
  status
)
VALUES
  (
    'system:admin:all',
    CONVERT(0xe7b3bbe7bb9fe69c80e9ab98e69d83e99990 USING utf8mb4),
    'system',
    'admin',
    'all',
    'Highest system permission. Grants all backend privileges.',
    'active'
  ),
  (
    'admin:rbac:manage',
    CONVERT(0xe7aea1e79086e8a792e889b2e69d83e99990 USING utf8mb4),
    'admin',
    'rbac',
    'manage',
    'Can create and edit permissions, roles, and user-role assignments.',
    'active'
  ),
  (
    'builder:app_form:manage',
    CONVERT(0xe7aea1e79086e8a1a8e58d95e5928ce5ba94e794a8 USING utf8mb4),
    'builder',
    'app_form',
    'manage',
    'Can create, edit, and delete forms and applications.',
    'active'
  ),
  (
    'builder:action_flow:manage',
    CONVERT(0xe7aea1e79086e58aa8e4bd9ce6b581 USING utf8mb4),
    'builder',
    'action_flow',
    'manage',
    'Can create, edit, and delete action flows.',
    'active'
  ),
  (
    'builder:workflow:manage',
    CONVERT(0xe7aea1e79086e5aea1e689b9e6b581 USING utf8mb4),
    'builder',
    'workflow',
    'manage',
    'Can create, edit, and delete approval workflows.',
    'active'
  ),
  (
    'admin:console:view',
    CONVERT(0xe69fa5e79c8be5908ee58fb0 USING utf8mb4),
    'admin',
    'console',
    'view',
    'Can enter and view backend administration pages.',
    'active'
  )
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  module = VALUES(module),
  resource = VALUES(resource),
  `action` = VALUES(`action`),
  description = VALUES(description),
  status = VALUES(status),
  deleted_at = NULL;

INSERT INTO roles (
  code,
  name,
  description,
  status
)
VALUES (
  'system_admin',
  CONVERT(0xe7b3bbe7bb9fe7aea1e79086e59198 USING utf8mb4),
  'Built-in role with full backend administration privileges. This role cannot be deleted.',
  'active'
)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  description = VALUES(description),
  status = VALUES(status),
  deleted_at = NULL;

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code IN (
  'system:admin:all',
  'admin:rbac:manage',
  'builder:app_form:manage',
  'builder:action_flow:manage',
  'builder:workflow:manage',
  'admin:console:view'
)
WHERE r.code = 'system_admin';

INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
JOIN roles r ON r.code = 'system_admin'
WHERE u.username = 'admin'
  AND u.deleted_at IS NULL;
