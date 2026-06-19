INSERT INTO option_sets (
  app_id,
  name,
  option_key,
  scope,
  description
)
VALUES (
  NULL,
  '系统字段类型',
  'system_field_types',
  'system',
  '表单字段类型的系统选项'
)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  description = VALUES(description),
  deleted_at = NULL;

INSERT INTO option_items (
  option_set_id,
  label,
  value,
  sort_order,
  is_enabled
)
SELECT option_sets.id, seed.label, seed.value, seed.sort_order, 1
FROM option_sets
JOIN (
  SELECT '单行文本' AS label, 'text' AS value, 1 AS sort_order
  UNION ALL SELECT '多行文本', 'textarea', 2
  UNION ALL SELECT '数字', 'number', 3
  UNION ALL SELECT '单选按钮', 'select', 4
  UNION ALL SELECT '日期', 'date', 5
  UNION ALL SELECT '人员', 'user', 6
) seed
WHERE option_sets.option_key = 'system_field_types'
  AND option_sets.scope = 'system'
ON DUPLICATE KEY UPDATE
  label = VALUES(label),
  sort_order = VALUES(sort_order),
  is_enabled = VALUES(is_enabled),
  deleted_at = NULL;
