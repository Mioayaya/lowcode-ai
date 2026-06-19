ALTER TABLE form_layouts
  DROP INDEX uk_form_layouts_form_type,
  ADD COLUMN name VARCHAR(128) NOT NULL DEFAULT '默认布局' AFTER form_id,
  ADD COLUMN is_default TINYINT(1) NOT NULL DEFAULT 0 AFTER schema_json,
  ADD COLUMN is_view TINYINT(1) NOT NULL DEFAULT 0 AFTER is_default,
  ADD COLUMN is_create TINYINT(1) NOT NULL DEFAULT 0 AFTER is_view,
  ADD COLUMN is_edit TINYINT(1) NOT NULL DEFAULT 0 AFTER is_create,
  ADD COLUMN is_initialized TINYINT(1) NOT NULL DEFAULT 0 AFTER is_edit,
  ADD COLUMN deleted_at DATETIME(3) NULL AFTER updated_at,
  ADD INDEX idx_form_layouts_form_updated (form_id, updated_at),
  ADD INDEX idx_form_layouts_deleted_at (deleted_at);

UPDATE form_layouts
SET
  name = CASE layout_type
    WHEN 'default' THEN '默认布局'
    WHEN 'view' THEN '查看布局'
    WHEN 'new' THEN '新建布局'
    WHEN 'edit' THEN '编辑布局'
    ELSE '布局'
  END,
  is_default = layout_type = 'default',
  is_view = layout_type = 'view',
  is_create = layout_type = 'new',
  is_edit = layout_type = 'edit';

ALTER TABLE form_layouts
  DROP COLUMN layout_type;
