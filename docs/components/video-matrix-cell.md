# NeVideoMatrixCell 视频矩阵单元格

`NeVideoMatrixCell` 是矩阵里的一个 grid item，负责单个视频格的全部展示与交互：

- 按 `cell.playerType` 渲染 `NeVideoPlayer`（LivePlayer）或 `NeStreamPlayer`（实时流）；
- 空态（`cell.emptyText` 非空）渲染空槽占位图与文案；
- 内置 OSD 头部、状态胶囊、视频源下拉、底部动作条与关闭按钮；
- 把拖拽事件交给外层 `NeVideoMatrix` 上下文处理；
- 通过插槽暴露 `#player` / `#overlay` / `#osd` / `#actions-extra` / `#actions` / `#extra`。

> 拖拽时拖入数据的 `dataTransfer` 结构、`emptyText` 必须清空等注意事项见
> [NeVideoMatrix 拖拽数据契约](./video-matrix.md#拖拽数据契约-重点)，本节不重复展开。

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

## 基础用法

单元格通常放在 `NeVideoMatrix` 的默认插槽里，用 `v-for` 渲染：

```vue
<NeVideoMatrix v-model:cells="cells" :layout="layout">
  <NeVideoMatrixCell
    v-for="(cell, index) in cells"
    :key="cell.id || cell.key"
    :cell="cell"
    :index="index"
    @close="handleClose(index)"
    @action="(key) => handleAction(cell, key)"
    @source-change="(key) => handleSourceChange(cell, key)"
  >
    <!-- 可选：替换播放器 -->
    <template #overlay>
      <MyAiOverlay v-if="cell.payload" :cell="cell" />
    </template>

    <!-- 可选：格级浮层（告警等），不拦截鼠标，内容自行设置 pointer-events -->
    <template #extra>
      <MyAlarm :sn="cell.payload?.serialNumber" />
    </template>

    <!-- 可选：在右侧默认动作前插入宿主动作 -->
    <template #actions-extra>
      <MyAiActions v-if="cell.showAiActions" :cell="cell" />
    </template>
  </NeVideoMatrixCell>
</NeVideoMatrix>
```

单元格也可以脱离矩阵单独渲染（用于预览等场景）：此时没有矩阵上下文，按默认上下文展示，**不会触发拖拽换位**。

## cell 数据契约（VideoMatrixCellData）

| 字段               | 类型                                                                            | 默认/必填                    | 说明                                                                      |
| ------------------ | ------------------------------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------- |
| `key`              | `string \| number`                                                              | 必填                         | 槽位稳定标识；组件内部用它生成播放器内容盒 id：`video_matrix_cell_${key}` |
| `id`               | `string \| number`                                                              | 有视频时必填                 | 设备/视频唯一标识；用于外部拖入去重、已有设备换位；空槽不带 `id`          |
| `emptyText`        | `string`                                                                        | 空槽必填                     | 非空即走空态分支（不渲染播放器）；空字符串表示该格渲染视频                |
| `videoUrl`         | `string`                                                                        | 直播源必填                   | LivePlayer 播放地址                                                       |
| `poster`           | `string`                                                                        | 可选                         | 播放器封面图                                                              |
| `title`            | `string`                                                                        | 可选                         | OSD 左侧标题                                                              |
| `subtitle`         | `string`                                                                        | 可选                         | OSD 标题后的任务名（带分隔线）                                            |
| `osd`              | `{ battery?: string; satellites?: number; rtk?: boolean; cameraMode?: number }` | 可选                         | OSD 电量、卫星格数（0-3）、RTK、相机模式                                  |
| `status`           | `{ text?: string; color?: string }`                                             | 可选                         | 状态胶囊文案与自定义主色；`color` 支持 CSS 变量                           |
| `sources`          | `Array<{ key: string; label: string; disabled?: boolean; tip?: string }>`       | 可选                         | 视频源下拉选项；`disabled` 时显示 `tip`                                   |
| `sourceKey`        | `string`                                                                        | 可选                         | 当前选中的源 key；受控，切换只 emit `source-change`，需消费端更新         |
| `actions`          | `VideoMatrixAction[]`                                                           | 可选                         | 动作条；关闭按钮为内置                                                    |
| `playerType`       | `'live' \| 'stream'`                                                            | 可选，默认 `'live'`          | `stream` 时走 `NeStreamPlayer`，否则走 `NeVideoPlayer`                    |
| `wsUrl`            | `string`                                                                        | `playerType='stream'` 时必填 | 实时流 host 地址（兼容旧字段 `aiPlayUrl`）                                |
| `streamId`         | `string`                                                                        | `playerType='stream'` 时必填 | 流 ID（兼容旧字段 `aiStreamId`）                                          |
| `payload`          | `unknown`                                                                       | 可选                         | 宿主业务原始数据，组件库不解析，仅随 `cell` 透传给插槽/事件               |
| `showAiActions` 等 | 任意                                                                            | 可选                         | 业务扩展字段，组件库不读取；可在插槽里按需使用                            |

### VideoMatrixAction

| 字段       | 类型                | 说明                                                  |
| ---------- | ------------------- | ----------------------------------------------------- |
| `key`      | `string`            | 动作标识，点击后通过 `action` 事件抛出                |
| `side`     | `'left' \| 'right'` | 默认 `'right'`；左侧固定有内置关闭按钮                |
| `hidden`   | `boolean`           | 为 `true` 时不渲染                                    |
| `disabled` | `boolean`           | 为 `true` 时置灰且点击不 emit                         |
| `text`     | `string`            | 有值渲染为文字胶囊按钮（如“进入驾驶舱”）              |
| `icon`     | `string`            | 无 `text` 时渲染的图标类名（如 `wrkj-video-refresh`） |
| `tooltip`  | `string`            | 图标按钮的悬浮提示                                    |

示例：

```js
const cell = {
  key: 0,
  id: 'uav-1',
  title: '无人机 01',
  subtitle: '巡检任务 A',
  videoUrl: 'https://example.com/live.m3u8',
  osd: { battery: '80%', satellites: 2, rtk: true },
  status: { text: '作业中', color: 'var(--ne-color-primary)' },
  sources: [
    { key: '1', label: '云台' },
    { key: '2', label: '舱内' },
    { key: '3', label: '舱外', disabled: true, tip: '当前设备不支持' },
  ],
  sourceKey: '1',
  actions: [
    { key: 'refresh', icon: 'wrkj-video-refresh', tooltip: '刷新', side: 'left' },
    { key: 'enter-cockpit', text: '进入驾驶舱', side: 'right' },
  ],
};
```

## Props

| 名称    | 类型                  | 默认值 | 说明                                             |
| ------- | --------------------- | ------ | ------------------------------------------------ |
| `cell`  | `VideoMatrixCellData` | 必填   | 单元格数据，见上表                               |
| `index` | `number`              | `0`    | 槽位下标；用于主画面跨格、拖拽换位、外部拖入定位 |

## 事件

| 名称            | 参数          | 说明                                                        |
| --------------- | ------------- | ----------------------------------------------------------- |
| `close`         | 无            | 点击内置关闭按钮（左下角电源图标）                          |
| `action`        | `key: string` | 点击非禁用动作按钮（左侧自定义动作或右侧动作）              |
| `source-change` | `key: string` | 视频源下拉选择变化；`cell.sourceKey` 是受控的，由消费端更新 |

## 插槽

| 名称             | 作用域     | 说明                                                                                         |
| ---------------- | ---------- | -------------------------------------------------------------------------------------------- |
| `#player`        | `{ cell }` | 整体替换默认播放器；不传时按 `playerType` 渲染 `NeStreamPlayer` / `NeVideoPlayer`            |
| `#overlay`       | 无         | 透传给默认 `NeVideoPlayer` 的 `overlay` 插槽，位于视频内容盒内（AI 识别框等坐标对齐内容）    |
| `#osd`           | 无         | 整体替换 OSD 头部；默认包含标题、任务名、电量、卫星/RTK、状态胶囊、源下拉                    |
| `#actions-extra` | 无         | 插入到右侧默认动作之前（如宿主 AI 开关按钮）                                                 |
| `#actions`       | 无         | 整体替换右侧动作组（不影响左侧内置关闭按钮）                                                 |
| `#extra`         | 无         | 格级浮层（告警等），层级在 OSD/动作条之上，默认 `pointer-events: none`，内容需自行设置可点击 |

## 默认渲染规则

- `cell.emptyText` 非空：只渲染空槽占位图与文案，不渲染播放器、OSD、动作条；`is-dragging` 时切到 hover 图并高亮背景；
- 默认播放器：
  - `cell.playerType === 'stream'` 且有 `wsUrl`/`aiPlayUrl`：`NeStreamPlayer`，`transport="ws"`、`:show-controls="false"`；
  - 其他情况：`NeVideoPlayer`，由 cell 显式传入 `autoplay / muted / live / loop / fluent / hide-stretch-button`，`contentId` 固定为 `video_matrix_cell_${key}`，`fit` 来自矩阵上下文；
- 只读态（`NeVideoMatrix` 的 `readonly=true`）：不渲染底部动作条，单元格不可拖拽；
- 源切换为受控：cell 内部不修改 `cell.sourceKey`，只 emit `source-change`。

## 样式

单元格的颜色全部走 `--ne-video-*` 变量，默认值对齐宿主 default 主题，可直接用 CSS 覆盖：

```css
:root {
  --ne-video-surface-tertiary: #f3f5f7;
  --ne-video-surface-icon-bg: rgb(86 88 90 / 10%);
  --ne-video-surface-overlay: rgb(29 33 39 / 90%);
  --ne-video-accent-primary: #004fe7;
}
```
