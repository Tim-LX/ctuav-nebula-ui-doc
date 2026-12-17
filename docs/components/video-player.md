# NeVideoPlayer 视频播放器

`NeVideoPlayer` 是对 LivePlayer 的封装（L1），在原始播放器之上统一处理：

- 按 `aspect` + 容器尺寸计算内容盒，保持画幅居中（黑边留在外层容器），`#overlay` 插槽放在内容盒内部，AI 识别框等坐标内容可直接对齐画面；
- 容器尺寸变化自动重算（`ResizeObserver` + 防抖），并对外抛出播放器矩形；
- 运行时按需加载 LiveQing 脚本与 LivePlayer 组件；
- 支持旋转横屏（`rotate`）、`fit` 填充模式、截图与常用播放控制。

视频矩阵中的 `NeVideoMatrixCell` 默认使用本组件；需要真实播放时，消费端的 LivePlayer 运行时地址与依赖由本组件统一处理。

## 引入

```ts
import { NeVideoPlayer } from '@ct-uav/nebula-ui';
import '@ct-uav/nebula-ui/video-player/style/css';
```

## 基础用法

```vue
<template>
  <div style="width: 640px; height: 360px">
    <NeVideoPlayer
      ref="playerRef"
      :video-url="videoUrl"
      content-id="my_live_player"
      aspect="16:9"
      fit="contain"
      :live="true"
      :autoplay="true"
      :muted="true"
      :controls="false"
      :loop="true"
      :fluent="true"
      :hide-stretch-button="true"
      @video-rect-emit="onRect"
      @get-screen-shot-img="onSnapshot"
    >
      <template #overlay>
        <div class="ai-overlay">AI 识别框 / 自定义覆盖层</div>
      </template>
    </NeVideoPlayer>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { NeVideoPlayer } from '@ct-uav/nebula-ui';

const playerRef = ref();
const videoUrl = 'https://example.com/live.m3u8';

function onRect(rect) {
  // 播放器内容盒的 DOMRect 更新（拖拽/缩放/全屏后）
}

function onSnapshot(image) {
  // 对应暴露方法 snap()，返回 LivePlayer 截图数据
}
</script>
```

## Props

| 名称                   | 类型                     | 默认值                            | 说明                                                         |
| ---------------------- | ------------------------ | --------------------------------- | ------------------------------------------------------------ |
| `videoUrl`             | `string`                 | `''`                              | 视频地址                                                     |
| `videoTitle`           | `string`                 | `''`                              | 视频标题                                                     |
| `poster`               | `string`                 | `''`                              | 封面图地址                                                   |
| `autoplay`             | `boolean`                | `false`                           | 是否自动播放                                                 |
| `controls`             | `boolean`                | `true`                            | 是否显示控制栏                                               |
| `loop`                 | `boolean`                | `false`                           | 是否循环播放                                                 |
| `live`                 | `boolean`                | `false`                           | 是否直播流                                                   |
| `muted`                | `boolean`                | `true`                            | 是否静音；注意浏览器通常要求静音才允许自动播放               |
| `fluent`               | `boolean`                | `false`                           | 是否开启流畅模式                                             |
| `waterMark`            | `string`                 | `''`                              | 水印                                                         |
| `hideBigPlayButton`    | `boolean`                | `false`                           | 隐藏大播放按钮                                               |
| `hideButton`           | `boolean`                | `false`                           | `hideBigPlayButton` 的别名（两者任一为 `true` 即隐藏）       |
| `hideFullscreenButton` | `boolean`                | `false`                           | 隐藏全屏按钮                                                 |
| `hideStretchButton`    | `boolean`                | `false`                           | 隐藏播放器自带拉伸按钮                                       |
| `hideFluentButton`     | `boolean`                | `false`                           | 隐藏流畅按钮                                                 |
| `dblclickFullscreen`   | `boolean`                | `false`                           | 双击全屏                                                     |
| `libUrl`               | `string`                 | `''`                              | 自定义 LiveQing 运行时库地址；不传使用库内置资产             |
| `contentId`            | `string`                 | 自动生成 `ne_video_player_${uid}` | 视频内容盒 DOM id；对外坐标/覆盖层依赖它定位                 |
| `aspect`               | `string \| number`       | `'16:9'`                          | 画幅，支持 `'16:9'`、`'4:3'` 或数值（如 `1.777`）            |
| `fit`                  | `'contain' \| 'stretch'` | `'contain'`                       | `contain` 保持画幅留黑边；`stretch` 交给 LivePlayer 拉伸填充 |
| `rotate`               | `boolean`                | `false`                           | 旋转成横屏（竖屏容器里放横屏画面）                           |

> 视频矩阵的 `NeVideoMatrixCell` 在渲染 `NeVideoPlayer` 时会显式传入 `autoplay / muted / live / loop / fluent / hideStretchButton / contentId / fit`，与宿主矩阵行为对齐；直接使用本组件时按上表默认值生效。

## 事件

| 名称               | 参数                         | 说明                                                           |
| ------------------ | ---------------------------- | -------------------------------------------------------------- |
| `getScreenShotImg` | `image: unknown`             | 转发 LivePlayer 的 `snapOutside`，调用 `snap()` 后返回截图数据 |
| `videoRectEmit`    | `rect: DOMRect \| undefined` | 内容盒尺寸/位置变化后抛出播放器矩形                            |

## 插槽

| 名称      | 说明                                                                                                                                          |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `overlay` | 放在视频内容盒内部、`z-index: 2` 且 `pointer-events: none`；子内容如需点击需自行设置 `pointer-events: auto`。适合 AI 识别框、标注、自定义按钮 |

## 实例方法（defineExpose）

| 方法                | 返回值                | 说明                                           |
| ------------------- | --------------------- | ---------------------------------------------- |
| `snap()`            | `void`                | 请求截图，结果通过 `getScreenShotImg` 事件返回 |
| `getCurrentTime()`  | `number \| undefined` | 当前播放进度（秒）                             |
| `play()`            | `void`                | 播放                                           |
| `pause()`           | `void`                | 暂停                                           |
| `updateVideoRect()` | `void`                | 手动触发一次 `videoRectEmit`                   |
| `getContentEl()`    | `HTMLElement \| null` | 获取视频内容盒 DOM（用于挂载覆盖层等）         |

## 运行时与依赖

- `@liveqing/liveplayer-v3` 已包含在库依赖中，消费端无需单独安装；
- LiveQing 运行时脚本默认使用库内置资产；需要走外部地址时传 `libUrl`；
- 加载失败会在控制台输出 `[NeVideoPlayer] failed to load live player`，组件保持空容器不抛错；
- 容器尺寸监听使用 `ResizeObserver`，尺寸变化经过 100ms 防抖后重算内容盒。

## 样式

外层容器默认底色为 `rgb(29 33 39)`，可通过 `--ne-video-player-bg` 覆盖；根类名为 `.ne-video-player`，内部内容盒为 `.video-content`，覆盖层为 `.video-overlay`。
