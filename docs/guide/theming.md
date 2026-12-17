# 主题定制

My UI 采用 CSS 变量 + SCSS 双层变量体系。

## 运行期：覆盖 CSS 变量

无需重新编译，直接覆盖即可换肤：

```css
:root {
  --ne-color-primary: #722ed1;
}
```

## 组件级覆盖

只改某个组件，不影响全局：

```css
.ne-user-badge-row {
  --ne-user-badge-row-badge-bg: #f0f0f0;
  --ne-user-badge-row-badge-color: #722ed1;
}
```

## 编译期：覆盖 SCSS 变量

> ⚠️ **这段只对「以源码方式使用组件库」有效**，例如 fork 后本地引用、monorepo 里直接引 `src/`。
> npm 包只发布 `es/` 与 `resolver/`（见 package.json 的 `files`），**不包含 `src/`**，
> 所以从 npm 安装的包**找不到**下面这个路径。走 npm 安装的场景请用前面的「运行期覆盖 CSS 变量」。

主题变量均以 `!default` 声明，可在引入前覆盖：

```scss
// 注意：变量层是 partial（源码里是 _var.scss），@use 时写不带下划线的名字
@use '@ct-uav/nebula-ui/src/styles/common/var' with (
  $colors: (
    'primary': (
      'base': #722ed1,
    ),
  )
);
```

源码里相关的两个文件：

| 文件                          | 作用                                                                   |
| ----------------------------- | ---------------------------------------------------------------------- |
| `src/styles/common/_var.scss` | 主题变量定义层（`$colors` 等 map + 函数/mixin），**无 CSS 输出**       |
| `src/styles/root.scss`        | 全局 CSS 变量输出层（把上面的定义落成 `:root { --ne-* }`），只产出一次 |

## 暗黑主题

```ts
import '@ct-uav/nebula-ui/styles/dark/css-vars.css';
```

暗黑主题只覆盖中性色变量，组件变量因引用全局变量会自动跟随。
