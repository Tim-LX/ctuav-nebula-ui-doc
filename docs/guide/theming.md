# 主题定制

NebulaUI 组件通过 CSS 变量控制配色，支持在运行期覆盖，无需重新编译。

## 全局变量

在 `:root` 覆盖全局主题变量即可换肤，例如把主色改为紫色：

```css
:root {
  --ne-color-primary: #722ed1;
}
```

## 组件级变量

只调整某个组件的配色，不影响其他组件：

```css
.ne-video-matrix-cell {
  --ne-video-surface-tertiary: #f0f4ff;
}

.ne-status-tag {
  --ne-status-tag-primary-color: #722ed1;
  --ne-status-tag-primary-bg-color: #f3e8ff;
}
```

各组件可覆盖的 token 以对应组件文档为准（例如视频矩阵相关组件见 [NeVideoMatrix](../components/video-matrix.md) 与 [NeVideoMatrixCell](../components/video-matrix-cell.md)）。

## 说明

- npm 包只发布构建产物 `es/` 与 `resolver/`，不包含 `src/` 源码，不支持通过 SCSS 源码变量重新编译主题；请使用 CSS 变量覆盖；
- 当前并非所有组件都完成了组件级 token 拆分，主题体系会随版本迭代逐步完善；未拆分的组件会跟随全局 `--ne-*` 变量。
