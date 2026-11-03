# 应用与表单 API

本文档是应用与表单配置模块的接口契约。前端调用本模块时优先阅读本文和 `examples/` 下的 JSON 示例。

## 通用约定

- Base URL：`/api`
- 鉴权：所有接口都需要 `Authorization: Bearer <accessToken>`。
- 权限：所有接口都需要 `builder:app_form:manage` 或 `system:admin:all`。
- 响应结构统一为：

```json
{
  "code": "OK",
  "message": "ok",
  "data": {},
  "requestId": "..."
}
```

常见错误码：

| code | HTTP | 说明 |
| --- | --- | --- |
| `INVALID_REQUEST` | 400 | 请求参数、JSON 结构、key 正则或字段类型不合法。 |
| `FORBIDDEN` | 403 | 当前用户没有应用与表单管理权限。 |
| `APP_NOT_FOUND` | 404 | 应用不存在或已删除。 |
| `APP_FOLDER_NOT_FOUND` | 404 | 应用文件夹不存在或已删除。 |
| `DIRECTORY_NOT_FOUND` | 404 | 目录不存在或已删除。 |
| `FORM_NOT_FOUND` | 404 | 表单不存在或已删除。 |
| `FORM_KEY_EXISTS` | 409 | `formKey` 在当前应用内重复。 |
| `DB_KEY_EXISTS` | 409 | `dbKey` 在平台内重复。 |
| `FORM_IN_USE` | 409 | 表单已被目录绑定，不能直接删除。 |
| `APP_NOT_EMPTY` | 409 | 应用下还有目录或表单，不能直接删除。 |

## Apps

### `GET /api/apps`

获取后台应用列表。

响应示例：`examples/apps-list.response.json`

### `GET /api/apps/workspace`

获取“所有应用”页面使用的文件夹分组和未归档应用。

响应示例：`examples/apps-workspace.response.json`

### `POST /api/apps`

创建应用。

请求示例：`examples/apps-create.request.json`
响应示例：`examples/apps-create.response.json`

字段：

- `name`：必填，最长 128。
- `icon`：可选，最长 255。
- `isPublished`：可选，默认 `false`。
- `folderId`：可选，为空时应用进入未归档区域。

### `PUT /api/apps/:id/info`

更新应用基础信息。

请求示例：

```json
{
  "name": "采购管理"
}
```

### `PUT /api/apps/reorder`

更新应用所属文件夹和排序。

请求示例：`examples/apps-reorder.request.json`

规则：

- `items` 中的应用 ID 不允许重复。
- `folderId` 可为 `null`，表示移动到未归档区域。
- 后端会按 `items` 顺序为每个区域重新计算 `sortOrder`。

## App Folders

### `POST /api/app-folders`

创建应用文件夹。

请求示例：`examples/app-folders-create.request.json`

### `PUT /api/app-folders/reorder`

更新应用文件夹排序。

请求示例：

```json
{
  "folderIds": [1, 2, 3]
}
```

### `DELETE /api/apps/:id`

删除应用。若应用下还有目录或表单，返回 `APP_NOT_EMPTY`。

响应示例：

```json
{
  "code": "OK",
  "message": "ok",
  "data": {
    "deleted": true
  },
  "requestId": "req-001"
}
```

## Directories

### `GET /api/apps/:appId/directories`

获取应用目录树。目录节点允许 `formId` 为空。

响应示例：`examples/directories-tree.response.json`

### `POST /api/apps/:appId/directories`

创建目录节点。

请求示例：`examples/directories-create.request.json`

规则：

- `parentId` 可为空。
- `formId` 可为空。
- `parentId` 对应目录必须属于当前应用。
- `formId` 对应表单必须属于当前应用。

### `PUT /api/directories/:id/link-form`

绑定或解绑目录表单。

请求示例：

```json
{
  "formId": 12
}
```

解绑时传：

```json
{
  "formId": null
}
```

### `PUT /api/directories/:id/move`

移动目录到根目录或其他目录下。

请求示例：`examples/directories-move.request.json`

规则：

- `parentId` 可为 `null`，表示移动为根目录。
- `parentId` 对应目录必须与当前目录属于同一个应用。
- 不允许将目录移动到自己或自己的子目录下。

## Forms

### `GET /api/apps/:appId/forms`

获取应用下的表单列表。

响应示例：`examples/forms-list.response.json`

### `POST /api/apps/:appId/forms`

创建表单，并自动初始化一条 `layoutType = "default"` 的空布局。

请求示例：`examples/forms-create.request.json`
响应示例：`examples/forms-create.response.json`

字段：

- `name`：必填，最长 128。
- `formKey`：必填，正则 `^[A-Za-z][A-Za-z0-9_]*$`，应用内唯一。
- `dbKey`：必填，正则 `^[A-Za-z][A-Za-z0-9_]*$`，平台内唯一。
- `description`：可选，最长 512。

### `GET /api/forms/:id`

获取表单基础信息。

### `DELETE /api/forms/:id`

删除表单。若表单已被目录绑定，返回 `FORM_IN_USE`。

## Fields

### `GET /api/forms/:id/fields`

获取表单字段列表。

响应示例：`examples/fields-list.response.json`

### `PUT /api/forms/:id/fields`

全量覆盖字段列表。

请求示例：`examples/fields-replace.request.json`

支持字段类型：

- `text`
- `number`
- `date`
- `select`
- `user`
- `attachment`

字段规则：

- `fieldKey` 使用正则 `^[A-Za-z][A-Za-z0-9_]*$`。
- `fieldKey` 在当前表单内唯一。
- `config` 必须是 JSON 对象；为空时后端默认 `{}`。

## Layouts

### `GET /api/forms/:id/layouts`

获取表单下的布局列表。返回布局名称、角色标记、初始化状态、更新时间和 `schema`。

### `POST /api/forms/:id/layouts`

创建普通布局。

请求体：

```json
{
  "name": "布局 2"
}
```

### `GET /api/forms/:id/layouts/:layoutType`

获取指定布局。

`layoutType` 可选值：

- `default`
- `new`
- `edit`
- `view`

响应示例：`examples/layout-default.response.json`

### `PUT /api/forms/:id/layouts/:layoutType`

创建或更新指定布局。

请求示例：`examples/layout-upsert.request.json`

### `PUT /api/layouts/:id`

按布局 ID 保存布局 schema。布局设计器使用该接口保存普通布局或特殊角色布局。

请求体：

```json
{
  "schema": {
    "version": 1,
    "widgets": []
  }
}
```

### `PUT /api/layouts/:id/initialize`

初始化布局，并将 `isInitialized` 标记为 `true`。

### `PUT /api/layouts/:id/roles/:layoutType`

设置布局角色。后端会重新计算角色互斥和默认兜底规则。

## Views

### `GET /api/forms/:id/views`

获取默认列表视图配置。

响应示例：`examples/view-default.response.json`

### `PUT /api/forms/:id/views`

创建或更新默认列表视图配置。

请求示例：`examples/view-upsert.request.json`
