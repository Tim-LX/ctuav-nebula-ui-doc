# ctuav-nebula-ui-doc

NebulaUI（`@ct-uav/nebula-ui`）组件库文档站，基于 VitePress 构建，部署在 GitHub Pages。

- 在线文档：https://tim-lx.github.io/ctuav-nebula-ui-doc/
- npm 包：https://www.npmjs.com/package/@ct-uav/nebula-ui
- 源码仓库：`nebula-ui`（内网代码平台）

## 文档结构

```text
docs/
├─ index.md                 首页
├─ guide/                   安装、接入、快速上手、主题、XSS、贡献指南
├─ components/              组件使用说明（当前：视频矩阵相关组件）
└─ design/                  组件分层规范、架构方案与治理手册
```

目前组件文档包含：

- [NeVideoMatrix 视频矩阵](./docs/components/video-matrix.md)（含拖拽 `dataTransfer` 数据契约）
- [NeVideoMatrixCell 视频矩阵单元格](./docs/components/video-matrix-cell.md)
- [NeMatrixLayoutPicker 矩阵布局选择器](./docs/components/matrix-layout-picker.md)
- [NeVideoPlayer 视频播放器](./docs/components/video-player.md)
- [NeStreamPlayer 实时流播放器](./docs/components/stream-player.md)

## 本地开发

```bash
npm install
npm run docs:dev      # 本地预览（带热更新）
npm run docs:build    # 构建静态站点到 docs/.vitepress/dist
npm run docs:preview  # 预览构建产物
```

本地默认 base 为 `/ctuav-nebula-ui-doc/`；如绑定自定义域名或部署到根路径：

```bash
DOCS_BASE=/ npm run docs:build
```

## 部署

仓库已包含 GitHub Actions 工作流 `.github/workflows/deploy.yml`：push 到 `main` 后自动构建并部署到 GitHub Pages。

首次启用需要在 GitHub 仓库完成一次设置：

1. 仓库设为 Public（私有仓库使用 Pages 取决于 GitHub 套餐）；
2. `Settings → Pages → Build and deployment → Source` 选择 **GitHub Actions**；
3. 推送 `main` 分支或在 Actions 页手动运行 `Deploy VitePress site to Pages`。

## License

[MIT](./LICENSE)
