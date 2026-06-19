# QA

## Q: 打开页面显示已登录，但点击后台按钮提示 `invalid or expired token`

### 问题现象

- 页面初次打开时看起来仍处于登录状态。
- 点击后台入口或访问需要鉴权的接口时，后端返回 `invalid or expired token`。
- 前端展示错误提示，但路由和页面状态没有及时回到登录页。

### 原因分析

前端之前把认证状态持久化到了 `localStorage`。浏览器关闭后，`localStorage` 仍会保留旧的 `accessToken`、用户信息和权限信息。

当 JWT 已经过期后，前端仍然能从本地恢复出“已登录”的 UI 状态；但后端 JWT 中间件会严格校验 token 有效期，所以请求后台接口时会返回 401，并提示 `invalid or expired token`。

本质上是前端本地登录态生命周期和后端 token 生命周期不一致：

- 前端：`localStorage` 长期保留登录态。
- 后端：JWT 按 `expiresIn` 到期失效。
- 结果：UI 认为已登录，请求实际已失效。

### 期望行为

- 打开页面时，如果没有当前浏览器会话内的有效 token，应进入登录页。
- 登录后，在浏览器未关闭且 token 未过期期间，多个窗口之间应保持 token 可用。
- 关闭浏览器后，下次打开页面不应继续复用旧登录态，应由路由守卫引导到登录页。
- token 到期后，前端应主动清空认证态，避免继续拿过期 token 请求后台。

### 解决方案

1. 将认证态存储从 `localStorage` 改为 `sessionStorage`。
   - 浏览器会话结束后，认证态自然失效。
   - 同时清理历史遗留的 `localStorage.lowcode.auth`，避免旧 token 继续污染状态。

2. 登录成功时记录绝对过期时间 `expiresAt`。
   - 后端仍返回 `expiresIn`。
   - 前端保存 `expiresAt = Date.now() + expiresIn * 1000`。
   - 初始化、路由守卫和同步认证时都会检查 `expiresAt`。

3. 过期或缺少 `expiresAt` 的历史认证态直接视为失效。
   - 防止旧版本存储的数据被误认为有效登录态。
   - 避免页面继续展示“假登录”状态。

4. 使用 `BroadcastChannel` 做当前浏览器会话内的跨窗口认证同步。
   - 新窗口打开时会请求其他窗口的有效认证态。
   - 已登录且未过期的窗口会回传当前 token、用户和权限信息。
   - 如果浏览器已全部关闭，则没有窗口响应，新页面会完成初始化并进入登录页。

5. 增加 token 到期定时清理。
   - 当前窗口持有 token 时，根据 `expiresAt` 安排自动 `logout`。
   - token 到期后清空认证态，路由守卫回到登录页。

### 涉及文件

- `frontend/src/store/slices/authSlice.ts`
  - 切换认证态存储到 `sessionStorage`。
  - 增加 `expiresAt`、过期判断、历史 `localStorage` 清理。
  - 过期 token 在同步和初始化阶段直接清空。

- `frontend/src/app/AppProviders.tsx`
  - 增加 `BroadcastChannel` 跨窗口认证同步。
  - 增加 token 到期自动退出定时器。

- `frontend/src/types/auth.ts`
  - 给认证状态类型增加 `expiresAt` 字段。

- `frontend/src/shared/api/auth.ts`
  - 登录响应转换时补充 `expiresAt`。

### 验证结果

已在 `frontend` 目录执行：

```bash
yarn build
```

构建通过。Vite 仍提示 chunk 体积较大，这是已有构建警告，不影响本次认证问题修复。
