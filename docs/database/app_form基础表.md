# 应用与表单配置基础表

本文档对应迁移文件：`backend/migrations/000005_app_form_config.up.sql`。

本文档定义应用、应用目录、表单、字段、布局和视图的第一阶段配置模型。运行态数据仍由后续 `data` 模块表承载；本文只描述可编辑配置层。

## 总体关系

```text
app_folders 1 ── n apps
apps 1 ── n app_directories
apps 1 ── n forms
forms 1 ── n form_fields
forms 1 ── n form_layouts
forms 1 ── n form_views
app_directories n ── 0..1 forms
```

边界规则：

- `app_folders`、`apps` 和 `app_directories` 归属 `form` 模块的应用构建能力，不放入 `admin` 模块。
- `app_directories.form_id` 只表达前台目录入口绑定，不表达表单归属。
- `forms.app_id` 是表单归属应用的唯一来源。
- 删除应用前应检查并处理目录、表单和后续运行态数据；第一阶段建议使用软删除。
- 删除表单前应检查目录绑定和后续运行态记录；第一阶段可先阻止删除已被目录绑定的表单。

## apps

应用表，顶层业务容器。

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | `BIGINT UNSIGNED` | 是 | 自增 | 应用主键。 |
| `folder_id` | `BIGINT UNSIGNED` | 否 | `NULL` | 所属应用文件夹，空表示未归档。 |
| `name` | `VARCHAR(128)` | 是 | 无 | 应用名称。 |
| `icon` | `VARCHAR(255)` | 是 | `''` | 应用图标，可保存图标名、URL 或资源 key。 |
| `is_published` | `TINYINT(1)` | 是 | `0` | 是否发布到前台入口。 |
| `sort_order` | `INT` | 是 | `0` | 后台和前台展示排序。 |
| `created_by` | `BIGINT UNSIGNED` | 否 | `NULL` | 创建人。 |
| `updated_by` | `BIGINT UNSIGNED` | 否 | `NULL` | 更新人。 |
| `created_at` | `DATETIME(3)` | 是 | `CURRENT_TIMESTAMP(3)` | 创建时间。 |
| `updated_at` | `DATETIME(3)` | 是 | 自动更新 | 更新时间。 |
| `deleted_at` | `DATETIME(3)` | 否 | `NULL` | 软删除时间。 |

索引与约束：

- 主键：`PRIMARY KEY (id)`
- 普通索引：`idx_apps_published_sort (is_published, sort_order)`
- 普通索引：`idx_apps_folder_sort (folder_id, sort_order)`
- 普通索引：`idx_apps_deleted_at (deleted_at)`

## app_folders

应用文件夹表，用于后台“所有应用”页面收纳应用。

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | `BIGINT UNSIGNED` | 是 | 自增 | 文件夹主键。 |
| `name` | `VARCHAR(128)` | 是 | 无 | 文件夹名称。 |
| `sort_order` | `INT` | 是 | `0` | 文件夹排序。 |
| `created_by` | `BIGINT UNSIGNED` | 否 | `NULL` | 创建人。 |
| `updated_by` | `BIGINT UNSIGNED` | 否 | `NULL` | 更新人。 |
| `created_at` | `DATETIME(3)` | 是 | `CURRENT_TIMESTAMP(3)` | 创建时间。 |
| `updated_at` | `DATETIME(3)` | 是 | 自动更新 | 更新时间。 |
| `deleted_at` | `DATETIME(3)` | 否 | `NULL` | 软删除时间。 |

索引与约束：

- 主键：`PRIMARY KEY (id)`
- 普通索引：`idx_app_folders_sort (sort_order)`
- 普通索引：`idx_app_folders_deleted_at (deleted_at)`

## app_directories

应用目录表，用于前台应用页面左侧目录树。

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | `BIGINT UNSIGNED` | 是 | 自增 | 目录主键。 |
| `app_id` | `BIGINT UNSIGNED` | 是 | 无 | 所属应用 ID。 |
| `parent_id` | `BIGINT UNSIGNED` | 否 | `NULL` | 父目录 ID，空表示根节点。 |
| `form_id` | `BIGINT UNSIGNED` | 否 | `NULL` | 绑定表单 ID，允许为空。 |
| `name` | `VARCHAR(128)` | 是 | 无 | 目录名称。 |
| `sort_order` | `INT` | 是 | `0` | 同级排序。 |
| `created_by` | `BIGINT UNSIGNED` | 否 | `NULL` | 创建人。 |
| `updated_by` | `BIGINT UNSIGNED` | 否 | `NULL` | 更新人。 |
| `created_at` | `DATETIME(3)` | 是 | `CURRENT_TIMESTAMP(3)` | 创建时间。 |
| `updated_at` | `DATETIME(3)` | 是 | 自动更新 | 更新时间。 |
| `deleted_at` | `DATETIME(3)` | 否 | `NULL` | 软删除时间。 |

索引与约束：

- 主键：`PRIMARY KEY (id)`
- 外键建议：`fk_app_directories_app (app_id) REFERENCES apps (id)`
- 外键建议：`fk_app_directories_parent (parent_id) REFERENCES app_directories (id)`
- 外键建议：`fk_app_directories_form (form_id) REFERENCES forms (id)`
- 普通索引：`idx_app_directories_app_parent_sort (app_id, parent_id, sort_order)`
- 普通索引：`idx_app_directories_form_id (form_id)`
- 普通索引：`idx_app_directories_deleted_at (deleted_at)`

服务端规则：

- `parent_id` 对应目录必须属于同一个 `app_id`。
- `form_id` 对应表单必须属于同一个 `app_id`。
- 禁止将目录移动到自己的子孙节点下。

## forms

表单主表，一张表单对应一组字段、布局和视图配置。

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | `BIGINT UNSIGNED` | 是 | 自增 | 表单主键。 |
| `app_id` | `BIGINT UNSIGNED` | 是 | 无 | 所属应用 ID。 |
| `name` | `VARCHAR(128)` | 是 | 无 | 表单名称。 |
| `form_key` | `VARCHAR(64)` | 是 | 无 | 表单唯一标识，应用内唯一。 |
| `db_key` | `VARCHAR(64)` | 是 | 无 | 数据库标识，第一阶段平台全局唯一。 |
| `description` | `VARCHAR(512)` | 是 | `''` | 表单说明。 |
| `status` | `VARCHAR(32)` | 是 | `draft` | 表单状态，建议值：`draft`、`published`、`disabled`。 |
| `created_by` | `BIGINT UNSIGNED` | 否 | `NULL` | 创建人。 |
| `updated_by` | `BIGINT UNSIGNED` | 否 | `NULL` | 更新人。 |
| `created_at` | `DATETIME(3)` | 是 | `CURRENT_TIMESTAMP(3)` | 创建时间。 |
| `updated_at` | `DATETIME(3)` | 是 | 自动更新 | 更新时间。 |
| `deleted_at` | `DATETIME(3)` | 否 | `NULL` | 软删除时间。 |

索引与约束：

- 主键：`PRIMARY KEY (id)`
- 外键建议：`fk_forms_app (app_id) REFERENCES apps (id)`
- 唯一索引：`uk_forms_app_form_key (app_id, form_key)`
- 唯一索引：`uk_forms_db_key (db_key)`
- 普通索引：`idx_forms_app_id (app_id)`
- 普通索引：`idx_forms_deleted_at (deleted_at)`

校验规则：

- `form_key` 和 `db_key` 使用正则：`^[A-Za-z][A-Za-z0-9_]*$`。
- 创建表单时必须在同一事务内初始化 `form_layouts` 的默认布局。

## form_fields

字段配置表，用于描述当前表单可编辑字段。

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | `BIGINT UNSIGNED` | 是 | 自增 | 字段主键。 |
| `form_id` | `BIGINT UNSIGNED` | 是 | 无 | 所属表单 ID。 |
| `name` | `VARCHAR(128)` | 是 | 无 | 字段显示名。 |
| `field_key` | `VARCHAR(64)` | 是 | 无 | 字段标识，表单内唯一。 |
| `type` | `VARCHAR(64)` | 是 | 无 | 字段类型，例如 `text`、`number`、`date`。 |
| `is_required` | `TINYINT(1)` | 是 | `0` | 是否必填。 |
| `config_json` | `JSON` | 否 | `NULL` | 字段扩展配置。 |
| `sort_order` | `INT` | 是 | `0` | 字段排序。 |
| `created_at` | `DATETIME(3)` | 是 | `CURRENT_TIMESTAMP(3)` | 创建时间。 |
| `updated_at` | `DATETIME(3)` | 是 | 自动更新 | 更新时间。 |
| `deleted_at` | `DATETIME(3)` | 否 | `NULL` | 软删除时间。 |

索引与约束：

- 主键：`PRIMARY KEY (id)`
- 外键建议：`fk_form_fields_form (form_id) REFERENCES forms (id)`
- 唯一索引：`uk_form_fields_form_field_key (form_id, field_key)`
- 普通索引：`idx_form_fields_form_sort (form_id, sort_order)`

## form_layouts

表单布局配置表。

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | `BIGINT UNSIGNED` | 是 | 自增 | 布局主键。 |
| `form_id` | `BIGINT UNSIGNED` | 是 | 无 | 所属表单 ID。 |
| `layout_type` | `VARCHAR(32)` | 是 | 无 | 布局类型：`default`、`new`、`edit`、`view`。 |
| `schema_json` | `JSON` | 是 | 无 | 布局 JSON 数据。 |
| `created_at` | `DATETIME(3)` | 是 | `CURRENT_TIMESTAMP(3)` | 创建时间。 |
| `updated_at` | `DATETIME(3)` | 是 | 自动更新 | 更新时间。 |

索引与约束：

- 主键：`PRIMARY KEY (id)`
- 外键建议：`fk_form_layouts_form (form_id) REFERENCES forms (id)`
- 唯一索引：`uk_form_layouts_form_type (form_id, layout_type)`

默认空布局：

```json
{
  "version": 1,
  "widgets": []
}
```

## form_views

表单列表视图配置表。

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | `BIGINT UNSIGNED` | 是 | 自增 | 视图主键。 |
| `form_id` | `BIGINT UNSIGNED` | 是 | 无 | 所属表单 ID。 |
| `name` | `VARCHAR(128)` | 是 | 无 | 视图名称。 |
| `config_json` | `JSON` | 是 | 无 | 列显隐、列宽、搜索字段等配置。 |
| `is_default` | `TINYINT(1)` | 是 | `0` | 是否默认视图。 |
| `created_at` | `DATETIME(3)` | 是 | `CURRENT_TIMESTAMP(3)` | 创建时间。 |
| `updated_at` | `DATETIME(3)` | 是 | 自动更新 | 更新时间。 |

索引与约束：

- 主键：`PRIMARY KEY (id)`
- 外键建议：`fk_form_views_form (form_id) REFERENCES forms (id)`
- 普通索引：`idx_form_views_form_id (form_id)`

建议默认视图配置：

```json
{
  "version": 1,
  "columns": [],
  "searchFields": [],
  "sort": []
}
```
