# NeMatrixLayoutPicker 矩阵布局选择器

矩阵布局设置面板（L2），包含三组布局预设（普通 / L 型 / 包围）、OSD 开关和画面显示模式切换。
通常与 `NeMatrixLayoutPicker` + `NeVideoMatrix` 组合使用；布局预设定义只保留在组件库内一份。

## 引入

```ts
import { NeMatrixLayoutPicker, gridOptions } from '@ct-uav/nebula-ui';
import '@ct-uav/nebula-ui/matrix-layout-picker/style/css';
```

## 基础用法

```vue
<template>
  <div class="panel-wrap" ref="panelRef">
    <NeMatrixLayoutPicker
      v-model="layout"
      v-model:osd-enable="osdEnable"
      v-model:display-mode="displayMode"
      :is-matrix-active="matrixVisible"
      @layout-change="onLayoutChange"
      @layout-select="onLayoutSelect"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { NeMatrixLayoutPicker, gridOptions } from '@ct-uav/nebula-ui';

// 未传 v-model 时面板默认选中 gridOptions[1]（grid_4），建议显式初始化
const layout = ref(gridOptions[1]);
const osdEnable = ref(true);
const displayMode = ref('adaptive');
const matrixVisible = ref(false);

// 切换到不同布局：展开矩阵并同步 cells 数量
function onLayoutChange(next) {
  matrixVisible.value = true;
  syncCellsToLayout(next);
}

// 重复点击当前布局：不切换布局，只切换矩阵显隐
function onLayoutSelect() {
  matrixVisible.value = !matrixVisible.value;
}
</script>
```

> 矩阵 `cells` 的长度必须与 `layout.num` 一致：`onLayoutChange` 里要按 `next.num` 补齐/裁剪空槽（示例见
> [NeVideoMatrix 基础用法](./video-matrix.md#基础用法)）。

## Props / v-model

| 名称                  | 类型                              | 默认值           | 说明                                                            |
| --------------------- | --------------------------------- | ---------------- | --------------------------------------------------------------- |
| `isMatrixActive`      | `boolean`                         | `false`          | 矩阵当前是否打开：`true` 时选中布局为实心主色，`false` 时只描边 |
| `v-model`             | `MatrixLayoutPreset \| undefined` | `gridOptions[1]` | 当前选中的布局预设对象                                          |
| `v-model:osdEnable`   | `boolean`                         | `true`           | OSD 信息开关                                                    |
| `v-model:displayMode` | `'adaptive' \| 'fill'`            | `'adaptive'`     | 画面显示模式：自适应 / 填充                                     |

## 事件

| 名称            | 参数                         | 说明                                                                     |
| --------------- | ---------------------------- | ------------------------------------------------------------------------ |
| `layout-change` | `layout: MatrixLayoutPreset` | 点击了与当前不同的布局；`v-model` 已同步更新，通常用于展开矩阵           |
| `layout-select` | `layout: MatrixLayoutPreset` | 点击了当前已选中的布局（重复点击）；不改变布局，通常用于切换矩阵面板显隐 |

## 布局预设

预设统一从组件库导出（根入口或 `@ct-uav/nebula-ui/matrix-layout-picker` 子路径均可）：

```ts
import {
  gridOptions, // 普通布局：grid_1 / grid_4 / grid_9 / grid_16 / grid_25
  lShapeOptions, // L 型布局：l_6 / l_8 / l_13
  surroundOptions, // 包围布局：surround_13
  matrixLayoutPresets, // 全部预设（按面板分组顺序展开）
  type MatrixLayoutPreset,
} from '@ct-uav/nebula-ui';
```

| 预设 id       | 名称     | num | columns × rows | 主画面 mainItem            |
| ------------- | -------- | --- | -------------- | -------------------------- |
| `grid_1`      | 普通布局 | 1   | 1 × 1          | 无                         |
| `grid_4`      | 普通布局 | 4   | 2 × 2          | 无                         |
| `grid_9`      | 普通布局 | 9   | 3 × 3          | 无                         |
| `grid_16`     | 普通布局 | 16  | 4 × 4          | 无                         |
| `grid_25`     | 普通布局 | 25  | 5 × 5          | 无                         |
| `l_6`         | L 型布局 | 6   | 3 × 3          | index 0，col 1-3 / row 1-3 |
| `l_8`         | L 型布局 | 8   | 4 × 4          | index 0，col 1-4 / row 1-4 |
| `l_13`        | L 型布局 | 13  | 4 × 4          | index 0，col 1-3 / row 1-3 |
| `surround_13` | 包围布局 | 13  | 4 × 4          | index 5，col 2-4 / row 2-4 |

`mainItem` 的起止线会直接写入对应 `NeVideoMatrixCell` 的 `grid-column` / `grid-row`。

## 与 NeVideoMatrix 联动

```vue
<template>
  <NeMatrixLayoutPicker
    v-model="layout"
    v-model:osd-enable="osdEnable"
    v-model:display-mode="displayMode"
    :is-matrix-active="matrixVisible"
    @layout-change="matrixVisible = true"
    @layout-select="matrixVisible = !matrixVisible"
  />

  <NeVideoMatrix
    v-model:cells="cells"
    :layout="layout"
    :fit="displayMode === 'fill' ? 'stretch' : 'contain'"
    :osd="osdEnable"
  >
    <NeVideoMatrixCell v-for="(cell, index) in cells" :key="cell.id || cell.key" :cell="cell" :index="index" />
  </NeVideoMatrix>
</template>
```

## 主题

面板颜色走 `--ne-video-panel-*` 变量，默认值为宿主 default 主题；其他项目可直接覆盖：

```css
:root {
  --ne-video-panel-bg: #ffffff;
  --ne-video-panel-accent: #004fe7;
  --ne-video-panel-divider: #f3f5f7;
}
```
