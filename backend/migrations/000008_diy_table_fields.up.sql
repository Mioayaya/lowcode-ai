ALTER TABLE form_fields
  ADD COLUMN diy_table_id BIGINT UNSIGNED NULL AFTER form_id;

UPDATE form_fields ff
JOIN diy_form_fields dff ON dff.form_field_id = ff.id
SET ff.diy_table_id = dff.diy_table_id
WHERE ff.diy_table_id IS NULL;

UPDATE form_fields ff
JOIN diy_tables dt ON dt.form_id = ff.form_id AND dt.table_type = 'main' AND dt.deleted_at IS NULL
SET ff.diy_table_id = dt.id
WHERE ff.diy_table_id IS NULL;

ALTER TABLE form_fields
  MODIFY COLUMN diy_table_id BIGINT UNSIGNED NOT NULL,
  DROP INDEX uk_form_fields_form_field_key,
  ADD UNIQUE KEY uk_form_fields_table_field_key (form_id, diy_table_id, field_key),
  ADD KEY idx_form_fields_diy_table_sort (diy_table_id, sort_order),
  ADD CONSTRAINT fk_form_fields_diy_table FOREIGN KEY (diy_table_id) REFERENCES diy_tables (id);
