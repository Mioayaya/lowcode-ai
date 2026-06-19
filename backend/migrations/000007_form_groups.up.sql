CREATE TABLE IF NOT EXISTS form_groups (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  app_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(128) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_by BIGINT UNSIGNED NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  deleted_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  KEY idx_form_groups_app_sort (app_id, sort_order),
  KEY idx_form_groups_deleted_at (deleted_at),
  CONSTRAINT fk_form_groups_app FOREIGN KEY (app_id) REFERENCES apps (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

ALTER TABLE forms
  ADD COLUMN group_id BIGINT UNSIGNED NULL AFTER app_id,
  ADD KEY idx_forms_group_id (group_id),
  ADD CONSTRAINT fk_forms_group FOREIGN KEY (group_id) REFERENCES form_groups (id);
