# LowCode Platform Frontend

企业内部低代码平台前端项目，基于 Vite、React 函数式组件和 TypeScript 初始化。

项目架构以 `docs/architecture/平台统筹.md` 为准；`低代码平台开发文档.md` 仅作为历史背景。

## 当前已接入

- Vite
- React
- TypeScript
- yarn
- Redux Toolkit
- Emotion CSS

## 统筹选型待接入

- React Router
- TanStack Query
- Arco Design
- Motion
- axios

后续按 architect skill 创建的统筹文档逐步接入上述能力。

## 目录结构

```text
frontend/
  public/              静态资源
  src/
    app/               应用入口组件和全局 Provider
    router/            路由配置
    store/             Redux Toolkit 全局状态
      slices/          全部 slice 统一放置
    types/             跨模块共享类型
    constants/         全局常量
    api/               axios 请求客户端和接口类型
    pages/             页面级组件
    components/        通用组件
    modules/           业务模块
      auth/
      form-designer/
      form-runtime/
      action-flow/
      workflow/
      admin/
      ai/
    shared/
      hooks/
      utils/
      styles/
    main.tsx           React 挂载入口
  index.html
  package.json
  tsconfig.json
  vite.config.ts
  yarn.lock
```

## 本地开发

```bash
yarn install
yarn dev
```

默认开发服务地址：

```text
http://localhost:5173
```

## 构建

```bash
yarn build
```

## 预览生产构建

```bash
yarn preview
```

## 开发约定

- 使用 React 函数式组件和 TypeScript。
- UI 组件库固定使用 Arco Design。
- CSS 方案使用 Emotion CSS；创建样式文件时统一命名为 `style.ts`，不使用 `CSS.ts`。
- 主题默认提供亮色和暗色两套 token，默认模式为 `system`，跟随系统颜色方案。
- 颜色、间距等主题值使用 TS token 表达，组件样式通过 Emotion 读取 theme。
- 动画可使用 Motion，采用基础动画模式，避免过度动效影响后台操作效率。
- 页面级组件放入 `src/pages`。
- 通用组件放入 `src/components`。
- 业务模块放入 `src/modules`，例如 `auth`、`form-designer`、`form-runtime`、`action-flow`、`workflow`、`admin`、`ai`。
- API 接口统一放入 `src/api`，请求客户端统一使用 `axios`，在统一实例内处理 `baseURL`、鉴权头、错误码和响应解包。
- 全局常量放入 `src/constants`。
- 全局变量和跨页面状态使用 Redux Toolkit，放入 `src/store`。
- Redux slice 统一放入 `src/store/slices`，由 `src/store/index.ts` 统一组合 reducer。
- 路由配置放入 `src/router`。
- 路由使用 React Router 的 BrowserRouter/history 模式，不使用 HashRouter，URL 中不带 `#`。
- `form-designer` 负责编辑态 Schema，不直接复用运行态内部状态。
- `form-runtime` 负责按已发布版本渲染、校验提示、只读/编辑态和字段权限表现。
- `action-flow` 和 `workflow` 的设计器只生成草稿配置；发布必须调用后端发布接口。
- 前端只做体验优化，权限校验必须由后端强制执行。
- AI 生成内容必须保持草稿态，用户确认后才能发布。

## 组件规范

- 对组件来说，一个文件夹就是一个组件。
- 组件文件夹下固定包含 `index.tsx` 和 `style.ts`。
- 当页面或组件代码过长时，可拆分 `childs` 子文件夹承载内部子组件。
- 自定义组件命名使用 `Mio` 前缀和大驼峰命名法，例如 `MioFormDesigner`、`MioWorkflowCanvas`。
- TSX 文件最外层容器命名为当前文件内 React 函数名加 `Div`，例如 `MioHomeDiv`。
- 类型别名命名为 `XxxType`。
- interface 命名为 `IXxxx`。

## 类型管理

- `src/types` 用于跨模块、跨页面复用的稳定类型，例如当前用户、权限、菜单、通用分页、通用枚举、主题模式、表单 Schema 运行态核心类型。
- `src/modules/<module>/types` 用于某个业务模块内部多个文件共享、但不应暴露给其它模块的类型。
- `src/api` 下维护请求和响应 DTO 类型；接口类型优先跟具体 API 文件放在一起，只有被多个 API 或模块复用时再提升到 `src/types`。
- 组件 props、组件内部状态、只服务当前文件的小型映射类型、由当前文件常量推导出来的类型，可以直接写在当前 `.ts` 或 `.tsx` 文件内。
- 样式和主题 token 的类型如果只服务 token 定义，可以和 token 放在同一文件；一旦被多个业务模块直接引用，再提升到 `src/types`。
- 不为“未来可能复用”的类型提前建全局类型；至少被两个模块或两个页面稳定使用后再提升。
- `src/types` 只放类型，不放请求逻辑、状态逻辑、组件或带业务副作用的函数。

## 代码风格

- 代码缩进统一使用两个空格。
- 字符串优先使用双引号。
- 语句末尾需要加分号。
- 每个文件末尾保留一行空行。

## 近期前端切片

1. 补齐路由、请求客户端和全局状态基础结构。
2. 实现登录页、基础布局、菜单和权限路由。
3. 实现表单模型页面的最小列表、创建、草稿保存流程。
4. 实现按已发布版本渲染的表单运行态最小闭环。
