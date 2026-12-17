# 快速上手

本页从安装到渲染第一个组件，按顺序完成即可。已有项目接入细节、按需样式规则与常见问题见 [从零接入](./integration.md)。

## 1. 安装

```bash
npm install @ct-uav/nebula-ui element-plus @element-plus/icons-vue
```

如果项目里还没有 Vue 3.4+：

```bash
npm install vue@^3.4.0
```

## 2. 完整引入

在入口文件同时注册 Element Plus 与 NebulaUI，并引入对应样式：

```ts
import { createApp } from 'vue';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import NebulaUI from '@ct-uav/nebula-ui';
import '@ct-uav/nebula-ui/styles/index.css';
import App from './App.vue';

const app = createApp(App);
app.use(ElementPlus);
app.use(NebulaUI);
app.mount('#app');
```

## 3. 使用第一个组件

```vue
<script setup lang="ts">
import { NeStatCard } from '@ct-uav/nebula-ui';
</script>

<template>
  <ne-stat-card title="统计项" :value="128" unit="次" />
</template>
```

完整引入时样式已经全部加载；按需引入时需要额外引入 `@ct-uav/nebula-ui/stat-card/style/css`（见下一节）。

## 4. 按需引入

### 手动按需引入

```ts
import { createApp } from 'vue';
import App from './App.vue';
import { NeStatCard } from '@ct-uav/nebula-ui';
import '@ct-uav/nebula-ui/stat-card/style/css';

const app = createApp(App);
app.use(NeStatCard);
app.mount('#app');
```

未使用的组件会被打包器自动 tree-shake 掉。每个组件的样式入口为 `@ct-uav/nebula-ui/<component-dir>/style/css`，例如：

- `@ct-uav/nebula-ui/video-matrix/style/css`
- `@ct-uav/nebula-ui/video-matrix-cell/style/css`
- `@ct-uav/nebula-ui/matrix-layout-picker/style/css`
- `@ct-uav/nebula-ui/status-tag/style/css`

### 自动按需引入（推荐）

先安装 `unplugin-vue-components`，再配置配套 resolver：

```bash
npm install -D unplugin-vue-components
```

```ts
// vite.config.ts
import Components from 'unplugin-vue-components/vite';
import { NebulaUIResolver } from '@ct-uav/nebula-ui/resolver';

export default {
  plugins: [Components({ resolvers: [NebulaUIResolver()] })],
};
```

之后模板中直接使用 `<ne-stat-card />` 即可，组件与对应样式会自动引入。`NebulaUIResolver({ importStyle: false })` 可关闭自动样式。

## 5. 字体图标

组件库内置一套 `wrkj` 字体图标，全量样式或组件按需样式中已经包含组件用到的图标样式。

如果业务代码里需要直接使用图标类名，可单独引入图标样式模块：

```ts
import '@ct-uav/nebula-ui/iconfont';
// 等价于 import '@ct-uav/nebula-ui/styles/iconfont.css';
```

```html
<i class="wrkj wrkj-flight"></i>
```

`./iconfont` 只包含 `@font-face`、字体文件与图标类名，与组件样式互相独立。

## 下一步

- 主题变量与组件级样式覆盖：[主题定制](./theming.md)
- 视频矩阵相关组件：[NeVideoMatrix](../components/video-matrix.md)
- 已有项目接入与常见问题：[从零接入](./integration.md)
