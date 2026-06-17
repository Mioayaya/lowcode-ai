# 认证与权限基础表

本文档对应迁移文件：`backend/migrations/000001_init_auth.up.sql`。

## 总体关系

当前第一版认证与权限模型采用 RBAC：

- 一个用户可以绑定多个角色。
- 一个角色可以绑定多个权限。
- 用户最终权限由其角色集合聚合得到。
- `users`、`roles`、`permissions` 使用软删除字段 `deleted_at`，关系表暂不软删除。

```text
users 1 ── n user_roles n ── 1 roles
roles 1 ── n role_permissions n ── 1 permissions
```

## users

用户账号表，归属 `auth` 模块。用于保存平台登录账号、展示名称、联系方式、密码摘要和账号状态。

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | `BIGINT UNSIGNED` | 是 | 自增 | 用户主键。 |
| `username` | `VARCHAR(64)` | 是 | 无 | 登录用户名，平台内唯一。 |
| `display_name` | `VARCHAR(128)` | 是 | `''` | 用户显示名称，可用于页面展示、审计展示。 |
| `email` | `VARCHAR(255)` | 是 | 无 | 邮箱，平台内唯一，可作为登录账号。 |
| `phone` | `VARCHAR(32)` | 否 | `NULL` | 手机号，当前未加唯一约束，后续可按登录策略调整。 |
| `password_hash` | `VARCHAR(255)` | 是 | 无 | 密码哈希，不保存明文密码。 |
| `status` | `VARCHAR(32)` | 是 | `active` | 用户状态。建议值：`active`、`disabled`。 |
| `last_login_at` | `DATETIME(3)` | 否 | `NULL` | 最近登录时间。 |
| `created_at` | `DATETIME(3)` | 是 | `CURRENT_TIMESTAMP(3)` | 创建时间。 |
| `updated_at` | `DATETIME(3)` | 是 | 自动更新 | 更新时间。 |
| `deleted_at` | `DATETIME(3)` | 否 | `NULL` | 软删除时间。 |

索引与约束：

- 主键：`PRIMARY KEY (id)`
- 唯一索引：`uk_users_username (username)`
- 唯一索引：`uk_users_email (email)`
- 普通索引：`idx_users_status (status)`
- 普通索引：`idx_users_deleted_at (deleted_at)`

注意事项：

- `password_hash` 应由后端使用安全哈希算法生成，例如 bcrypt 或 argon2id。
- 查询有效用户时应过滤 `deleted_at IS NULL`。
- 权限判断必须在后端完成，前端只做展示优化。

## roles

角色表，归属 `auth` 模块。用于抽象一组权限集合，例如系统管理员、表单设计者、审批人等。

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | `BIGINT UNSIGNED` | 是 | 自增 | 角色主键。 |
| `code` | `VARCHAR(64)` | 是 | 无 | 角色编码，平台内唯一，适合后端鉴权和初始化数据引用。 |
| `name` | `VARCHAR(128)` | 是 | 无 | 角色名称，面向用户展示。 |
| `description` | `VARCHAR(512)` | 是 | `''` | 角色说明。 |
| `status` | `VARCHAR(32)` | 是 | `active` | 角色状态。建议值：`active`、`disabled`。 |
| `created_at` | `DATETIME(3)` | 是 | `CURRENT_TIMESTAMP(3)` | 创建时间。 |
| `updated_at` | `DATETIME(3)` | 是 | 自动更新 | 更新时间。 |
| `deleted_at` | `DATETIME(3)` | 否 | `NULL` | 软删除时间。 |

索引与约束：

- 主键：`PRIMARY KEY (id)`
- 唯一索引：`uk_roles_code (code)`
- 普通索引：`idx_roles_status (status)`
- 普通索引：`idx_roles_deleted_at (deleted_at)`

注意事项：

- `code` 应保持稳定，不建议在业务上线后随意修改。
- 删除角色前应检查是否仍有关联用户或业务配置引用。

## permissions

权限点表，归属 `auth` 模块。用于描述后端可校验的最小权限点。

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `id` | `BIGINT UNSIGNED` | 是 | 自增 | 权限主键。 |
| `code` | `VARCHAR(128)` | 是 | 无 | 权限编码，平台内唯一。 |
| `name` | `VARCHAR(128)` | 是 | 无 | 权限名称，面向管理端展示。 |
| `module` | `VARCHAR(64)` | 是 | 无 | 所属模块，例如 `auth`、`form`、`data`、`workflow`。 |
| `resource` | `VARCHAR(64)` | 是 | 无 | 资源类型，例如 `user`、`role`、`form`、`record`。 |
| `action` | `VARCHAR(64)` | 是 | 无 | 操作类型，例如 `create`、`read`、`update`、`delete`、`publish`。 |
| `description` | `VARCHAR(512)` | 是 | `''` | 权限说明。 |
| `status` | `VARCHAR(32)` | 是 | `active` | 权限状态。建议值：`active`、`disabled`。 |
| `created_at` | `DATETIME(3)` | 是 | `CURRENT_TIMESTAMP(3)` | 创建时间。 |
| `updated_at` | `DATETIME(3)` | 是 | 自动更新 | 更新时间。 |
| `deleted_at` | `DATETIME(3)` | 否 | `NULL` | 软删除时间。 |

索引与约束：

- 主键：`PRIMARY KEY (id)`
- 唯一索引：`uk_permissions_code (code)`
- 组合索引：`idx_permissions_module_resource_action (module, resource, action)`
- 普通索引：`idx_permissions_status (status)`
- 普通索引：`idx_permissions_deleted_at (deleted_at)`

注意事项：

- 建议权限编码使用稳定格式，例如 `form:definition:create`。
- 业务接口应基于后端权限点校验，不依赖前端路由隐藏。
- 字段级权限后续由 `form` 模块定义，运行态由 `data` 模块计算。

## user_roles

用户角色关系表，归属 `auth` 模块。用于表达用户和角色的多对多关系。

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `user_id` | `BIGINT UNSIGNED` | 是 | 无 | 用户 ID，引用 `users.id`。 |
| `role_id` | `BIGINT UNSIGNED` | 是 | 无 | 角色 ID，引用 `roles.id`。 |
| `created_at` | `DATETIME(3)` | 是 | `CURRENT_TIMESTAMP(3)` | 绑定时间。 |

索引与约束：

- 联合主键：`PRIMARY KEY (user_id, role_id)`
- 外键：`fk_user_roles_user (user_id) REFERENCES users (id)`
- 外键：`fk_user_roles_role (role_id) REFERENCES roles (id)`

注意事项：

- 联合主键避免同一用户重复绑定同一角色。
- 当前迁移未设置级联删除，删除用户或角色前应先处理关系数据。

## role_permissions

角色权限关系表，归属 `auth` 模块。用于表达角色和权限点的多对多关系。

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `role_id` | `BIGINT UNSIGNED` | 是 | 无 | 角色 ID，引用 `roles.id`。 |
| `permission_id` | `BIGINT UNSIGNED` | 是 | 无 | 权限 ID，引用 `permissions.id`。 |
| `created_at` | `DATETIME(3)` | 是 | `CURRENT_TIMESTAMP(3)` | 授权时间。 |

索引与约束：

- 联合主键：`PRIMARY KEY (role_id, permission_id)`
- 外键：`fk_role_permissions_role (role_id) REFERENCES roles (id)`
- 外键：`fk_role_permissions_permission (permission_id) REFERENCES permissions (id)`

注意事项：

- 联合主键避免同一角色重复绑定同一权限。
- 当前迁移未设置级联删除，删除角色或权限前应先处理关系数据。

## 常用查询示例

查询用户拥有的权限：

```sql
SELECT DISTINCT
  p.code,
  p.name,
  p.module,
  p.resource,
  p.action
FROM users u
JOIN user_roles ur ON ur.user_id = u.id
JOIN roles r ON r.id = ur.role_id
JOIN role_permissions rp ON rp.role_id = r.id
JOIN permissions p ON p.id = rp.permission_id
WHERE u.id = ?
  AND u.deleted_at IS NULL
  AND u.status = 'active'
  AND r.deleted_at IS NULL
  AND r.status = 'active'
  AND p.deleted_at IS NULL
  AND p.status = 'active';
```

查询角色下的用户：

```sql
SELECT
  u.id,
  u.username,
  u.display_name,
  u.status
FROM roles r
JOIN user_roles ur ON ur.role_id = r.id
JOIN users u ON u.id = ur.user_id
WHERE r.code = ?
  AND r.deleted_at IS NULL
  AND u.deleted_at IS NULL;
```

## 后续扩展建议

- 增加初始化数据迁移，写入默认管理员角色、基础权限点和首个管理员账号。
- 增加 `auth` 模块应用服务，统一处理用户、角色、权限的创建和绑定。
- 增加审计日志，在用户授权、角色授权、账号状态变更时写入 `audit` 模块。
- 如后续引入组织或租户，需要评估在用户、角色和权限绑定表中增加组织或租户维度。
