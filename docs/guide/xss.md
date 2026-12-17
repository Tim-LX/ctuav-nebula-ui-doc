# XSS 防护

组件库内置一套 XSS 防护能力，用来安全地渲染**服务端返回的富文本 HTML**（消息中心、公告、富文本详情等场景）。

三个层次，按需取用：

| 层次                         | 用法                               | 适合场景                                       |
| ---------------------------- | ---------------------------------- | ---------------------------------------------- |
| `v-xss` / `v-safe-html` 指令 | `<div v-xss="html"></div>`         | 把原来写 `v-html` 的地方就地替换，迁移成本最低 |
| `filterHtml` 等纯函数        | `computed(() => filterHtml(html))` | 需要自定义过滤选项，或大列表里反复渲染         |
| 组件内置                     | `<ne-msg-tip :content="html" />`   | 消息弹窗等组件默认已开启过滤                   |

## v-xss 指令

`app.use(NebulaUI)` 时会自动全局注册 `v-xss` 与 `v-safe-html`（两者是**同一个指令**，只是名字不同，`v-safe-html` 语义自解释），模板里直接用：

```vue
<template>
  <div v-xss="notice.content"></div>
  <!-- 等价写法 -->
  <div v-safe-html="notice.content"></div>
</template>
```

也可以只按需在组件里注册：

```ts
import { vXss } from '@ct-uav/nebula-ui';

export default { directives: { xss: vXss } };
```

注意事项：

- 与 `v-html` 相同：元素里不要再写子节点，会被 `innerHTML` 整体覆盖；非字符串值按空内容处理；
- SSR 安全：指令实现了 `getSSRProps`，服务端渲染时同样输出内容，不会出现 hydration 前空白；
- 业务方已有自己的过滤策略时，再注册一次同名指令即可覆盖（Vue 后注册者优先）。

## 纯函数 filterHtml

需要自定义过滤选项时直接调函数：

```ts
import { computed } from 'vue';
import { filterHtml } from '@ct-uav/nebula-ui';

const safeContent = computed(() =>
  filterHtml(raw, {
    // 在默认白名单上追加属性
    extendAllowList: { p: ['data-id'] },
    // 限制图片只能引用自家 CDN
    allowedImageHosts: ['cdn.example.com'],
    // 外链不自动补 rel / target（默认会补 noopener noreferrer + _blank）
    hardenExternalLink: false,
  })
);
```

同时导出的还有：

- `filterText(text)` —— 不保留任何标签，全部转义成可见字符（标题、备注等纯文本字段）；
- `sanitizeUrl(url, options)` —— 单独校验一个 URL（协议白名单 + 实体解码），适合手动绑 `href`/`src` 的场景；
- `escapeHtml` / `unescapeHtml` —— HTML 特殊字符的转义与反转义。

纯函数也可以不经组件树按需引入：

```ts
import { filterHtml } from '@ct-uav/nebula-ui/xss';
```

## 安全策略要点

默认策略与业务工程原 `src/utils/xss.js` 保持同一套思路，但修了其中几个真实缺陷：

- **URL 协议白名单**（http/https/mailto/tel + 相对地址），先剔除控制字符、解码实体再判协议，黑名单写法拦不住的 `java\tscript:`、`&#106;avascript:` 都会被拒；
- **属性值统一转义**，杜绝值里带引号闭合属性的注入；
- 行内 `style` 走属性/取值双白名单，不放行 `position`、`z-index` 这类可以把自己伪装成浮层的属性；
- `data:` 图片只放行位图（png/jpeg/gif/webp），`svg` 可内嵌脚本故不放行。

## msg-tip 默认已接入

`NeMsgTip` 的 `content` / `realTimeObj.content` 直接传原生 HTML 即可，组件默认 `sanitize: true`：

```vue
<ne-msg-tip :content="notice.content" />

<!-- 需要放宽白名单时 -->
<ne-msg-tip :content="notice.content" :sanitize-options="{ extendAllowList: { p: ['data-id'] } }" />
```
