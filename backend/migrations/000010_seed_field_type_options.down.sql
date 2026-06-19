UPDATE option_items
JOIN option_sets ON option_sets.id = option_items.option_set_id
SET option_items.deleted_at = CURRENT_TIMESTAMP(3)
WHERE option_sets.scope = 'system'
  AND option_sets.option_key = 'system_field_types';

UPDATE option_sets
SET deleted_at = CURRENT_TIMESTAMP(3)
WHERE scope = 'system'
  AND option_key = 'system_field_types';
