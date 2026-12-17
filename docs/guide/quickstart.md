# 快速上手

## 完整引入

```ts
import { createApp } from 'vue';
import NebulaUI from '@ct-uav/nebula-ui';
import '@ct-uav/nebula-ui/styles/index.css';
import App from './App.vue';

createApp(App).use(NebulaUI).mount('#app');
```

## 手动按需引入

```ts
import { NeStatCard } from '@ct-uav/nebula-ui';
import '@ct-uav/nebula-ui/stat-card/style/css';

app.use(NeStatCard);
```

未使用的组件会被打包器自动 tree-shake 掉。

## 自动按需引入（推荐）

借助 `unplugin-vue-components` 与配套 resolver：

```ts
// vite.config.ts
import Components from 'unplugin-vue-components/vite';
import { NebulaUIResolver } from '@ct-uav/nebula-ui/resolver';

export default {
  plugins: [Components({ resolvers: [NebulaUIResolver()] })],
};
```

之后模板中直接使用 `<ne-stat-card />` 即可，组件与样式都会自动引入。

## 字体图标

组件库内置一套 `wrkj` 字体图标（iconfont.cn 项目 4671361）。

- **完整引入 / 按需引入组件**：图标样式已自动包含，无需额外操作。
- **在业务代码里直接使用图标类名**（如 `<i class="wrkj wrkj-flight">`），单独引入图标样式模块即可：

```ts
import '@ct-uav/nebula-ui/iconfont';
// 等价于 import '@ct-uav/nebula-ui/styles/iconfont.css';
```

```html
<i class="wrkj wrkj-flight"></i>
```

`./iconfont` 是一个独立的样式模块：只含 `@font-face`、字体文件与图标类名，
与组件样式互相独立 —— 其它业务产品线即使不引入 NebulaUI 组件，也可以只引它来统一图标风格。

## 暗黑模式

```ts
import '@ct-uav/nebula-ui/styles/dark/css-vars.css';
```

给 `<html>` 元素添加 `dark` 类即可切换：

```ts
document.documentElement.classList.toggle('dark');
```
