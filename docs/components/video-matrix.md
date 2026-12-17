# NeVideoMatrix 视频矩阵

`NeVideoMatrix` 是视频矩阵的**容器**，负责：

- 按 `layout` 计算网格行列；
- 通过 `v-model:cells` 维护槽位数据；
- 提供拖拽上下文（内部换位、外部拖入）；
- 渲染默认插槽里的 `NeVideoMatrixCell`，以及矩阵级浮层插槽 `#panel`。

> 矩阵是**纯受控组件**：不会自动生成槽位，也不会自己拉流。`cells` 的条数必须和 `layout.num` 一致，
> 布局变大时由消费端补齐空槽，布局缩小时裁剪槽位。否则会出现“L 型 6 宫格只渲染 4 个视频”的问题。
>
> 单元格的完整字段契约与插槽见 [NeVideoMatrixCell 单元格](./video-matrix-cell.md)。

## 引入

```ts
import { NeVideoMatrix, NeVideoMatrixCell } from '@ct-uav/nebula-ui';
import '@ct-uav/nebula-ui/video-matrix/style/css';
import '@ct-uav/nebula-ui/video-matrix-cell/style/css';
import '@ct-uav/nebula-ui/video-player/style/css';
import '@ct-uav/nebula-ui/stream-player/style/css';
import '@ct-uav/nebula-ui/status-tag/style/css';
import '@ct-uav/nebula-ui/text-tooltip/style/css';
```

全量样式（`@ct-uav/nebula-ui/styles/index.css`）已包含上述样式，不需要逐项引入。

## 基础用法

```vue
<template>
  <div class="matrix-wrap">
    <NeVideoMatrix
      v-model:cells="cells"
      :layout="layout"
      :fit="fit"
      :osd="true"
      :readonly="false"
      :drop-adapter="dropAdapter"
    >
      <NeVideoMatrixCell
        v-for="(cell, index) in cells"
        :key="cell.id || cell.key"
        :cell="cell"
        :index="index"
        @close="onClose(cell)"
        @action="onAction(cell, $event)"
        @source-change="onSourceChange(cell, $event)"
      />

      <!-- 矩阵级单例浮层：抽屉、弹窗等，与单元格同级 -->
      <template #panel>
        <MyDrawer v-model:visible="drawerVisible" />
      </template>
    </NeVideoMatrix>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { NeVideoMatrix, NeVideoMatrixCell, gridOptions } from '@ct-uav/nebula-ui';

const layout = ref(gridOptions[1]); // grid_4
const fit = ref('contain');
const drawerVisible = ref(false);

let nextKey = 0;
function createEmptyCell() {
  return { key: nextKey++, emptyText: '请选择或拖入视频' };
}
function createCells(num) {
  return Array.from({ length: num }, createEmptyCell);
}

const cells = ref(createCells(layout.value.num));

// 关键：布局变化时补齐/裁剪槽位，条数始终跟随 layout.num
watch(layout, (next) => {
  const num = next?.num ?? 4;
  const nextCells = cells.value.slice(0, num);
  while (nextCells.length < num) nextCells.push(createEmptyCell());
  cells.value = nextCells;
});

// 外部拖入的简化适配器：完整字段说明见下方“拖拽数据契约”
function dropAdapter(raw) {
  if (!raw?.id || !raw.videoUrl) return null;
  return {
    id: raw.id,
    videoUrl: raw.videoUrl,
    payload: raw.payload,
    emptyText: '', // 必须清空目标格原有空态文案
  };
}

function onClose(cell) {
  // 只清空数据、保留槽位 key
  const index = cells.value.findIndex((item) => item.key === cell.key);
  if (index !== -1) cells.value[index] = { key: cell.key, emptyText: '请选择或拖入视频' };
}

function onSourceChange(cell, key) {
  // sourceKey 为受控字段，由消费端更新；如播放地址随源变化，同时更新 videoUrl / playerType / wsUrl
  cell.sourceKey = key;
}

function onAction(cell, key) {
  // 处理 refresh / enter-cockpit 等动作；关闭按钮走 onClose
}
</script>
```

## 拖拽数据契约（重点）

矩阵有两种拖拽场景：

1. **矩阵内部换位**：按住单元格拖到另一个单元格，交换两个槽位，emit `cell-swap`；
2. **外部拖入**：从设备列表/树等外部区域拖设备到空槽，通过 `dataTransfer` 传递数据，emit `drop-external`。

内部换位不需要写 `dataTransfer` 数据；**外部拖入必须由拖拽源按约定写入 `text/plain` 的 JSON 字符串**，否则矩阵无法识别数据，表现为“拖进去了但视频不能播放”。

### 1. 拖拽源写法

```js
function onDeviceDragStart(event, device) {
  event.dataTransfer.effectAllowed = 'copy';
  event.dataTransfer.setData(
    'text/plain',
    JSON.stringify({
      id: device.id, // 必须：设备/视频唯一标识
      videoUrl: device.playUrl || device.videoUrl || '', // 直播必须：播放地址
      payload: device, // 推荐：业务侧原始数据，组件库不解析
    })
  );
}
```

对应的设备列表元素：

```vue
<div draggable="true" @dragstart="onDeviceDragStart($event, device)">
  {{ device.name }}
</div>
```

要点：

- 必须写 **`text/plain`**，且值是 **`JSON.stringify(...)` 后的字符串**；写成对象、其他 MIME 类型或非 JSON 字符串都会被忽略；
- 只传可序列化数据：`payload` 里不要放 DOM、函数、循环引用；数据很大时建议只传 `id`，在 `dropAdapter` 里用 `id` 回查完整设备记录；
- 拖拽源只负责 `dragstart` 写数据；放置目标不需要消费端再写 `dragover/drop`，`NeVideoMatrixCell` 已经绑定了 `@dragover.prevent`、`@drop.prevent` 等处理。

### 2. 矩阵如何消费拖入数据

`NeVideoMatrix` 在 `drop` 时按以下顺序处理：

1. 读取 `event.dataTransfer.getData('text/plain')` 并 `JSON.parse`，解析失败/为空直接忽略；
2. 若传了 `dropAdapter`，调用 `dropAdapter(raw)`，返回 `null` 表示拒绝；否则把 `raw` 直接当作 `Partial<VideoMatrixCellData>`；
3. 如果 `patch.id` 对应的设备已经存在于其他槽位，则交换已有槽位与目标空槽；否则把 `patch` **浅合并**到目标槽位：`{ ...cells[index], ...patch }`；
4. emit `drop-external`。

外部拖入只会落在**空槽**上：目标格已有 `id` 时不会接受外部拖入；拖拽悬停高亮也只会出现在空槽。

### 3. 为什么“拖进去了但视频不能播放”

最常见的原因是 `patch` 没有清掉目标格原有的 `emptyText`，或者缺少播放所需字段。记住下面几条：

| 字段                 | 要求                                                                       | 缺失后果                                                                                      |
| -------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `id`                 | 必填，设备/视频唯一标识                                                    | 无法去重/与已有设备换位；业务关闭单元格可能失效                                               |
| `videoUrl`           | 直播源必填；无 `dropAdapter` 时由拖拽源写入                                | `NeVideoPlayer` 没有地址，不播放                                                              |
| `emptyText`          | **拖入有视频的格时必须传 `''`**（或由 `dropAdapter` 返回 `emptyText: ''`） | 浅合并会保留目标格原来的 `'请选择或拖入视频'`，`NeVideoMatrixCell` 仍走空态分支，视频不会渲染 |
| `playerType`         | `'stream'` 时走实时流；缺省/`'live'` 走 LivePlayer                         | 实时流设备误走 LivePlayer 无法播放                                                            |
| `wsUrl` / `streamId` | `playerType: 'stream'` 时必填                                              | `NeStreamPlayer` 不渲染/无流                                                                  |
| `key`                | **不要在拖入数据里传 `key`**，矩阵保留目标槽位原有 `key`                   | 会覆盖槽位 key，导致 `contentId` 变化、视频组件重挂                                           |

推荐用 `dropAdapter` 做字段规整和校验，而不是直接把原始拖拽数据合并进 `cell`：

```js
function dropAdapter(raw) {
  if (!raw || !raw.id) return null;

  const device = deviceMap.get(raw.id) || raw;
  const isStream = device.playerType === 'stream' || !!device.streamId;
  const videoUrl = device.videoUrl || device.playUrl || '';
  const wsUrl = device.wsUrl || '';

  if (isStream ? !wsUrl : !videoUrl) return null;

  return {
    id: device.id,
    payload: device,
    videoUrl,
    emptyText: '', // 必须清空，否则目标格仍显示空态
    playerType: isStream ? 'stream' : 'live',
    wsUrl,
    streamId: device.streamId || '',
    // 以下展示字段按需补充
    title: device.name || '',
    subtitle: '',
    osd: { battery: '--', satellites: 0, rtk: false },
    sources: [{ key: '1', label: '云台' }],
    sourceKey: '1',
    actions: [],
  };
}
```

> 不传 `dropAdapter` 时，`raw` 本身就是 `patch`，同样必须满足上表：至少包含 `id`、播放地址/流字段，以及 `emptyText: ''`。

### 4. 事件说明

| 事件            | 载荷                              | 触发时机                                                                   |
| --------------- | --------------------------------- | -------------------------------------------------------------------------- |
| `cell-swap`     | `{ from: number; to: number }`    | 矩阵内部拖拽换位；或外部拖入的设备已存在于其他槽位、与目标空槽交换时       |
| `drop-external` | `{ raw: unknown; index: number }` | 外部拖入被接受并写入目标槽位后（若发生同设备换位，也会先触发 `cell-swap`） |

通过 `v-model:cells` 更新后的 `cells` 已包含拖入结果；如需同步业务侧原有数据结构，监听 `update:cells` 或 `drop-external` 做转换。

## Props

| 名称            | 类型                                                     | 默认值                                          | 说明                                                                                     |
| --------------- | -------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `layout`        | `VideoMatrixLayout`                                      | `{ id: 'grid_4', num: 4, columns: 2, rows: 2 }` | 矩阵布局；`columns/rows` 决定网格，`num` 决定槽位数，`mainItem` 决定主画面跨格           |
| `fit`           | `'contain' \| 'stretch'`                                 | `'contain'`                                     | 通过上下文透传给单元格内的 `NeVideoPlayer`；`contain` 保持画幅留黑边，`stretch` 拉伸填充 |
| `osd`           | `boolean`                                                | `true`                                          | 通过上下文透传给单元格，控制 OSD 头部显隐                                                |
| `readonly`      | `boolean`                                                | `false`                                         | 只读态（如只读展示）：禁止拖拽、隐藏底部动作条                                             |
| `dropAdapter`   | `(raw: unknown) => Partial<VideoMatrixCellData> \| null` | `null`                                          | 外部拖入数据适配器，返回 `null` 拒绝本次拖入；不传时直接把 `raw` 当 patch                |
| `v-model:cells` | `VideoMatrixCellData[]`                                  | `[]`                                            | 槽位数组，长度应与 `layout.num` 一致                                                     |

### VideoMatrixLayout

```ts
interface VideoMatrixLayout {
  id?: string;
  num?: number; // 槽位数，消费端按它补齐 cells
  columns?: number; // 网格列数
  rows?: number; // 网格行数
  mainItem?: {
    index: number; // 主画面所在的 cell 下标（v-for 的 index）
    columnStart?: number; // CSS Grid 起止线，从 1 开始
    columnEnd?: number;
    rowStart?: number;
    rowEnd?: number;
  };
}
```

## 事件

| 名称            | 参数                             | 说明                                                       |
| --------------- | -------------------------------- | ---------------------------------------------------------- |
| `update:cells`  | `(cells: VideoMatrixCellData[])` | `v-model:cells` 更新（换位、外部拖入、关闭单元格等操作后） |
| `cell-swap`     | `{ from, to }`                   | 槽位交换完成                                               |
| `drop-external` | `{ raw, index }`                 | 外部拖入完成                                               |

## 插槽

| 名称     | 说明                                                  |
| -------- | ----------------------------------------------------- |
| 默认插槽 | 放置 `NeVideoMatrixCell`，通常用 `v-for` 遍历 `cells` |
| `#panel` | 矩阵级单例浮层（抽屉、弹窗等），与单元格同级          |

## 布局预设

布局预设随库导出，不需要在各业务项目重复维护：

```ts
import {
  gridOptions, // grid_1 / grid_4 / grid_9 / grid_16 / grid_25
  lShapeOptions, // l_6 / l_8 / l_13
  surroundOptions, // surround_13
  matrixLayoutPresets, // 全部预设
  type MatrixLayoutPreset,
} from '@ct-uav/nebula-ui';
```

每个预设字段：`id / type / typeLabel / iconClass / num / columns / rows / mainItem?`，可直接作为 `layout` 传入，也可配合 [NeMatrixLayoutPicker](./matrix-layout-picker.md) 做布局切换。

## 主题与样式

- 视频矩阵相关 token 均带默认值，其他项目不接主题桥接也能直接使用默认外观；
- 可用 `--ne-video-*` 覆盖单元格/播放器配色，例如：

```css
:root {
  --ne-video-surface-tertiary: #f3f5f7;
  --ne-video-accent-primary: #004fe7;
}
```

- 需要与业务侧主题联动时，在业务侧把 `--ne-video-*` 映射到自己的调色板变量即可，组件库内部不依赖业务侧 CSS 变量。
