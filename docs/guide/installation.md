# 安装

## 环境要求

| 依赖                      | 版本      | 说明                                       |
| ------------------------- | --------- | ------------------------------------------ |
| Vue                       | `^3.4.0`  | 组件库基于 Vue 3 `<script setup>` 与 TS 编写 |
| Element Plus              | `^2.14.0` | 组件内部复用 Element Plus 组件，需引入其样式 |
| `@element-plus/icons-vue` | `^2.3.2`  | Element Plus 图标依赖                      |
| Node.js                   | `>=18`    | 构建环境要求                               |

Vue、Element Plus、`@element-plus/icons-vue` 均为 `peerDependencies`，需要使用方项目自行安装，组件库不会重复打包。

## 安装依赖

```bash
npm install @ct-uav/nebula-ui
```

补齐 peer 依赖（项目里已有的可以跳过）：

```bash
npm install vue@^3.4.0 element-plus@^2.14.0 @element-plus/icons-vue@^2.3.2
```

## 引入样式

全量引入时在入口文件引入 Element Plus 与组件库样式：

```ts
import 'element-plus/dist/index.css';
import '@ct-uav/nebula-ui/styles/index.css';
```

按需引入的样式写法见 [快速上手](./quickstart.md)，详细接入说明见 [从零接入](./integration.md)。
