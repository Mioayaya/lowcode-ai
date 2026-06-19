ALTER TABLE form_fields
  DROP FOREIGN KEY fk_form_fields_diy_table,
  DROP INDEX idx_form_fields_diy_table_sort,
  DROP INDEX uk_form_fields_table_field_key,
  ADD UNIQUE KEY uk_form_fields_form_field_key (form_id, field_key),
  DROP COLUMN diy_table_id;
