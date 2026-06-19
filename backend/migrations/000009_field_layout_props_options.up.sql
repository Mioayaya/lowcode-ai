CREATE TABLE IF NOT EXISTS form_field_layout_props (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  form_field_id BIGINT UNSIGNED NOT NULL,
  form_id BIGINT UNSIGNED NOT NULL,
  diy_table_id BIGINT UNSIGNED NOT NULL,
  layout_type VARCHAR(32) NOT NULL,
  visible TINYINT(1) NOT NULL DEFAULT 1,
  editable TINYINT(1) NOT NULL DEFAULT 1,
  required TINYINT(1) NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uk_field_layout_props_field_layout (form_field_id, layout_type),
  KEY idx_field_layout_props_table_layout_sort (diy_table_id, layout_type, sort_order),
  KEY idx_field_layout_props_form_layout (form_id, layout_type),
  CONSTRAINT fk_field_layout_props_form FOREIGN KEY (form_id) REFERENCES forms (id),
  CONSTRAINT fk_field_layout_props_table FOREIGN KEY (diy_table_id) REFERENCES diy_tables (id),
  CONSTRAINT fk_field_layout_props_field FOREIGN KEY (form_field_id) REFERENCES form_fields (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO form_field_layout_props (
  form_field_id,
  form_id,
  diy_table_id,
  layout_type,
  visible,
  editable,
  required,
  sort_order
)
SELECT
  ff.id,
  ff.form_id,
  ff.diy_table_id,
  layouts.layout_type,
  1,
  CASE WHEN layouts.layout_type = 'view' THEN 0 ELSE 1 END,
  CASE WHEN layouts.layout_type = 'view' THEN 0 ELSE ff.is_required END,
  ff.sort_order
FROM form_fields ff
JOIN (
  SELECT 'new' AS layout_type
  UNION ALL SELECT 'edit'
  UNION ALL SELECT 'view'
) layouts
WHERE ff.deleted_at IS NULL
ON DUPLICATE KEY UPDATE
  form_id = VALUES(form_id),
  diy_table_id = VALUES(diy_table_id);

CREATE TABLE IF NOT EXISTS option_sets (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  app_id BIGINT UNSIGNED NULL,
  name VARCHAR(128) NOT NULL,
  option_key VARCHAR(64) NOT NULL,
  scope VARCHAR(32) NOT NULL DEFAULT 'app',
  description VARCHAR(512) NOT NULL DEFAULT '',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  deleted_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_option_sets_scope_key (scope, option_key),
  KEY idx_option_sets_app (app_id),
  KEY idx_option_sets_deleted_at (deleted_at),
  CONSTRAINT fk_option_sets_app FOREIGN KEY (app_id) REFERENCES apps (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS option_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  option_set_id BIGINT UNSIGNED NOT NULL,
  label VARCHAR(128) NOT NULL,
  value VARCHAR(128) NOT NULL,
  color VARCHAR(32) NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  is_enabled TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  deleted_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_option_items_set_value (option_set_id, value),
  KEY idx_option_items_set_sort (option_set_id, sort_order),
  KEY idx_option_items_deleted_at (deleted_at),
  CONSTRAINT fk_option_items_set FOREIGN KEY (option_set_id) REFERENCES option_sets (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
