ALTER TABLE forms
  DROP FOREIGN KEY fk_forms_group,
  DROP KEY idx_forms_group_id,
  DROP COLUMN group_id;

DROP TABLE IF EXISTS form_groups;
