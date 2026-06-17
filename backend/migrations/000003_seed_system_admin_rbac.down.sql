DELETE ur
FROM user_roles ur
JOIN users u ON u.id = ur.user_id
JOIN roles r ON r.id = ur.role_id
WHERE u.username = 'admin'
  AND r.code = 'system_admin';

DELETE rp
FROM role_permissions rp
JOIN roles r ON r.id = rp.role_id
JOIN permissions p ON p.id = rp.permission_id
WHERE r.code = 'system_admin'
  AND p.code IN (
    'system:admin:all',
    'admin:rbac:manage',
    'builder:app_form:manage',
    'builder:action_flow:manage',
    'builder:workflow:manage',
    'admin:console:view'
  );

DELETE FROM roles WHERE code = 'system_admin';
DELETE FROM permissions WHERE code IN (
  'system:admin:all',
  'admin:rbac:manage',
  'builder:app_form:manage',
  'builder:action_flow:manage',
  'builder:workflow:manage',
  'admin:console:view'
);
