# NeStreamPlayer 实时流播放器

`NeStreamPlayer` 封装实时流 SDK 的 `<stream-player>` 自定义元素（AI 流等场景使用），把 SDK 的属性、事件与实例方法转成 Vue 组件接口。
视频矩阵中当 `cell.playerType === 'stream'` 时由 `NeVideoMatrixCell` 自动使用本组件。

## 引入

```ts
import { NeStreamPlayer } from '@ct-uav/nebula-ui';
import '@ct-uav/nebula-ui/stream-player/style/css';
```

如果模板中直接写原生 `<stream-player>` 标签（而不是通过本组件），请在打包器的 Vue 编译选项中声明：

```ts
// vite.config.ts
vue({
  template: {
    compilerOptions: { isCustomElement: (tag) => tag === 'stream-player' },
  },
});
```

通过 `NeStreamPlayer` 使用不需要改这个配置（组件内部模板已在库构建阶段编译）。

## 基础用法

```vue
<template>
  <div style="width: 640px; height: 360px">
    <NeStreamPlayer
      ref="playerRef"
      :ws-url="wsUrl"
      :stream-id="streamId"
      transport="ws"
      :show-controls="false"
      @playing="onPlaying"
      @alarm="onAlarm"
      @error="onError"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { NeStreamPlayer } from '@ct-uav/nebula-ui';

const playerRef = ref();
const wsUrl = 'wss://example.com';
const streamId = 'stream-001';

function onPlaying(detail) {}
function onAlarm(detail) {}
function onError(detail) {}
</script>
```

## Props

| 名称                       | 类型                               | 默认值                 | 说明                                                       |
| -------------------------- | ---------------------------------- | ---------------------- | ---------------------------------------------------------- |
| `id`                       | `string`                           | `''`                   | 播放器元素 id                                              |
| `wsUrl`                    | `string`                           | `''`                   | 实时流 host 地址，SDK 内部派生 signaling / notify 两条 URL |
| `streamId`                 | `string`                           | `''`                   | 流 ID，需与 notify 告警里的 cid 一致                       |
| `transport`                | `'ws' \| 'rtc'`                    | `'ws'`                 | 媒体传输通道：WebSocket 二进制 / WebRTC DataChannel        |
| `alarmSource`              | `'ws-notify' \| 'overlay'`         | `'ws-notify'`          | 告警通道                                                   |
| `strictPts`                | `boolean`                          | `true`                 | 是否严格 pts 匹配                                          |
| `delayMs`                  | `number`                           | `1000`                 | 播放缓冲深度（ms）                                         |
| `signalFlow`               | `'client-offer' \| 'server-offer'` | `'client-offer'`       | 信令流程                                                   |
| `autoPlay`                 | `boolean`                          | `true`                 | 是否自动播放                                               |
| `showControls`             | `boolean`                          | `true`                 | 是否显示内置控制栏                                         |
| `showBbox`                 | `boolean`                          | `true`                 | 是否显示检测框                                             |
| `showConfidence`           | `boolean`                          | `false`                | 是否在 ROI 标签上显示置信度                                |
| `poster`                   | `string`                           | `''`                   | 封面图地址                                                 |
| `posterText`               | `string`                           | `'请选择设备进行播放'` | 未出画面时的占位文案                                       |
| `showAlgoSettings`         | `boolean`                          | `true`                 | 是否显示内置算法配置按钮                                   |
| `showRoi`                  | `boolean`                          | `true`                 | 是否显示 ROI                                               |
| `filterByAlgoId`           | `boolean`                          | `true`                 | 是否按 `algoFilter` 过滤检测框                             |
| `algoFilter`               | `string`                           | `''`                   | 算法配色/过滤配置 JSON 字符串                              |
| `roi`                      | `string`                           | `''`                   | ROI 数据 JSON 字符串；不传时由 SDK 通过 wss-notify 查询    |
| `roiStyle`                 | `string`                           | `''`                   | ROI 样式 JSON 字符串                                       |
| `alarmThrottle`            | `number`                           | `0`                    | 告警节流（ms）                                             |
| `alarmReportMode`          | `'immediate' \| 'batched'`         | `'immediate'`          | 告警上报模式                                               |
| `alarmMaxReportIntervalMs` | `number`                           | `200`                  | `batched` 模式下的定时上报间隔（ms）                       |
| `libUrl`                   | `string`                           | `''`                   | 自定义运行时 SDK 地址；不传使用库内置资产                  |

## 事件

SDK 自定义元素事件统一转发为 Vue 事件，参数为 `CustomEvent.detail`：

`alarm`、`snapshot-alarm`、`playing`、`error`、`roi`、`roi-error`、`roi-changed`、`roi-fetch-error`、`running-algos`、`running-algos-error`、`display-config`。

## 实例方法（defineExpose）

| 方法                     | 说明                            |
| ------------------------ | ------------------------------- |
| `requestSnapshot()`      | 请求截图                        |
| `setRoi(data)`           | 设置 ROI 数据                   |
| `setRoiStyle(style)`     | 设置 ROI 样式                   |
| `setRoiVisible(visible)` | 设置 ROI 显隐                   |
| `play()`                 | 播放                            |
| `pause()`                | 暂停                            |
| `getElement()`           | 获取内部 `<stream-player>` 元素 |

## 运行时与依赖

- 组件挂载时调用 `loadStreamPlayerLib(libUrl || undefined)` 加载 SDK；若全局已存在 `<stream-player>` 自定义元素不会重复注入；
- SDK 加载/运行失败通过 `error` 事件抛出 `{ message }`（`loadStreamPlayerLib` 失败时也会 emit）；
- 在 `NeVideoMatrixCell` 中默认以 `transport="ws"`、`:show-controls="false"` 渲染；`wsUrl` 取 `cell.wsUrl || cell.aiPlayUrl`，`streamId` 取 `cell.streamId || cell.aiStreamId`。

## 样式

根元素类名 `.ne-stream-player`，默认铺满父容器且不参与定位；在 `NeVideoMatrixCell` 中由单元格样式保证其处于 OSD/动作条下方（`z-index: 0` 层叠上下文）。
