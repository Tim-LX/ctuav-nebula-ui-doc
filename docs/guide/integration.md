# 从零接入

本页面向**已有 Vue 3 项目**接入 NebulaUI 的说明，重点覆盖依赖检查、样式集成、主题变量与常见问题。第一次跑通示例请先看 [快速上手](./quickstart.md)。

## 开始前的准备

- **技术栈**：Vue `^3.4.0`（组件库基于 Vue 3 `<script setup>` 与 TS 编写）
- **Peer 依赖**：`element-plus` `^2.14.0`、`@element-plus/icons-vue` `^2.3.2`（需自行安装并引入 Element Plus 样式）
- **构建工具**：支持 ESM 与 CSS 按需引入的打包器（推荐 Vite）
- **可选**：`unplugin-vue-components`（自动按需引入时使用）

```bash
npm install @ct-uav/nebula-ui element-plus @element-plus/icons-vue
# 项目尚未升级到 Vue 3.4+ 时：
npm install vue@^3.4.0
```

## 引入方式

三种方式按项目情况选一种，完整代码示例见 [快速上手](./quickstart.md)：

| 方式         | 写法                                                              | 适合场景                         |
| ------------ | ----------------------------------------------------------------- | -------------------------------- |
| 完整引入     | `app.use(NebulaUI)` + `import '@ct-uav/nebula-ui/styles/index.css'` | 快速接入、使用组件较多           |
| 手动按需引入 | 按需 import 组件，再引入对应 `@ct-uav/nebula-ui/<dir>/style/css`   | 组件少、希望精确控制样式         |
| 自动按需引入 | `unplugin-vue-components` + `NebulaUIResolver`                     | 项目已使用 unplugin 自动引入体系 |

### 按需样式的对应关系

- 组件样式入口固定在 `@ct-uav/nebula-ui/<component-dir>/style/css`；
- 组合组件内部会用到其他组件（例如 `NeVideoMatrixCell` 内部使用 `NeStatusTag`、`NeVideoPlayer`、`NeStreamPlayer`），手动按需时需把用到的组件样式一并引入，或直接使用全量样式；
- 全量样式入口 `@ct-uav/nebula-ui/styles/index.css` 已包含 Element Plus 之外的本库样式与字体图标，不需要再逐个引入组件样式。

## 样式与 Element Plus

- 必须引入 Element Plus 自身样式：`import 'element-plus/dist/index.css';`
- 本库组件内部的 Element Plus 组件会跟随引入的 Element Plus 样式；
- 本库主题通过 `--ne-*` CSS 变量控制，可在 `:root` 或局部容器覆盖，详见 [主题定制](./theming.md)；
- 若使用全量样式，入口文件顺序建议为：

```ts
import 'element-plus/dist/index.css';
import '@ct-uav/nebula-ui/styles/index.css';
```

## 常见问题

- **弹窗被父级容器裁剪了？**
  弹窗类组件（如 `NeVerifyDialog`、`NeBindDialog`）默认挂载到 `body`。请避免给它们的上层容器设置 `transform`、`filter`、`will-change: transform`、`contain: paint`——这些属性会形成新的包含块，导致 `position: fixed` 被裁剪。

- **按钮/主题色不符合预期？**
  确认已经引入本库样式入口（`@ct-uav/nebula-ui/styles/index.css` 或各组件 `style/css`）。如果项目自定义了 Element Plus 主题，请确认样式引入顺序与覆盖优先级。

- **字体图标不显示？**
  业务代码里直接使用 `wrkj` 图标类名时，单独引入图标样式：`import '@ct-uav/nebula-ui/iconfont';`

- **TypeScript 类型提示从哪里来？**
  组件均提供类型声明，从 `@ct-uav/nebula-ui` 导入组件即可获得 props/events 提示；布局预设类型 `MatrixLayoutPreset` 同样从包根导出。

- **可以在非 Vue 技术栈项目中使用吗？**
  本库是 Vue 3 组件库，需要项目使用 Vue 3；非 Vue 项目需要自行封装适配层。

## 安全

渲染服务端返回的富文本 HTML 时，请使用组件库提供的 XSS 防护能力，详见 [XSS 防护](./xss.md)。
