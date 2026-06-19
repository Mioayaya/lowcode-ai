DROP TABLE IF EXISTS diy_form_fields;
DROP TABLE IF EXISTS diy_tables;

ALTER TABLE form_fields
  DROP COLUMN db_key;
