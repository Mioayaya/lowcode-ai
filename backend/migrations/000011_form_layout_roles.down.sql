ALTER TABLE form_layouts
  ADD COLUMN layout_type VARCHAR(32) NOT NULL DEFAULT 'default' AFTER form_id;

UPDATE form_layouts
SET layout_type = CASE
  WHEN is_view = 1 THEN 'view'
  WHEN is_create = 1 THEN 'new'
  WHEN is_edit = 1 THEN 'edit'
  ELSE 'default'
END;

ALTER TABLE form_layouts
  ADD UNIQUE KEY uk_form_layouts_form_type (form_id, layout_type),
  DROP INDEX idx_form_layouts_form_updated,
  DROP INDEX idx_form_layouts_deleted_at,
  DROP COLUMN name,
  DROP COLUMN is_default,
  DROP COLUMN is_view,
  DROP COLUMN is_create,
  DROP COLUMN is_edit,
  DROP COLUMN is_initialized,
  DROP COLUMN deleted_at;
