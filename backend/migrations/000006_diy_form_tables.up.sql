ALTER TABLE form_fields
  ADD COLUMN db_key VARCHAR(64) NOT NULL DEFAULT '' AFTER field_key;

CREATE TABLE IF NOT EXISTS diy_tables (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  form_id BIGINT UNSIGNED NOT NULL,
  table_key VARCHAR(64) NOT NULL,
  table_type VARCHAR(32) NOT NULL,
  parent_table_id BIGINT UNSIGNED NULL,
  name VARCHAR(128) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  deleted_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_diy_tables_table_key (table_key),
  KEY idx_diy_tables_form_type (form_id, table_type),
  KEY idx_diy_tables_deleted_at (deleted_at),
  CONSTRAINT fk_diy_tables_form FOREIGN KEY (form_id) REFERENCES forms (id),
  CONSTRAINT fk_diy_tables_parent FOREIGN KEY (parent_table_id) REFERENCES diy_tables (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS diy_form_fields (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  form_id BIGINT UNSIGNED NOT NULL,
  diy_table_id BIGINT UNSIGNED NOT NULL,
  form_field_id BIGINT UNSIGNED NOT NULL,
  field_key VARCHAR(64) NOT NULL,
  db_key VARCHAR(64) NOT NULL,
  column_type VARCHAR(64) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  deleted_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_diy_form_fields_field (form_field_id),
  UNIQUE KEY uk_diy_form_fields_table_db_key (diy_table_id, db_key),
  KEY idx_diy_form_fields_form (form_id),
  KEY idx_diy_form_fields_deleted_at (deleted_at),
  CONSTRAINT fk_diy_form_fields_form FOREIGN KEY (form_id) REFERENCES forms (id),
  CONSTRAINT fk_diy_form_fields_table FOREIGN KEY (diy_table_id) REFERENCES diy_tables (id),
  CONSTRAINT fk_diy_form_fields_field FOREIGN KEY (form_field_id) REFERENCES form_fields (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
