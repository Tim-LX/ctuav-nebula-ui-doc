import { defineConfig } from 'vitepress';

export default defineConfig({
  title: 'NebulaUI',
  description: 'ctuav 的 Vue 3 + Element Plus 组件库文档',
  // GitHub Pages 项目站点默认部署在 /<repo>/ 下；绑定自定义域名时可用 DOCS_BASE=/ 覆盖
  base: process.env.DOCS_BASE || '/ctuav-nebula-ui-doc/',
  themeConfig: {
    nav: [
      { text: '指南', link: '/guide/installation' },
      { text: '组件', link: '/components/video-matrix' },
      { text: '设计与方案', link: '/design/分层目录与分包方案' },
      { text: '快速上手', link: '/guide/quickstart' },
    ],
    sidebar: {
      '/guide/': [
        {
          text: '开始',
          items: [
            { text: '安装', link: '/guide/installation' },
            { text: '从零接入', link: '/guide/integration' },
            { text: '快速上手', link: '/guide/quickstart' },
            { text: '主题定制', link: '/guide/theming' },
            { text: 'XSS 防护', link: '/guide/xss' },
            { text: '剥离与贡献', link: '/guide/contributing' },
          ],
        },
      ],
      '/components/': [
        {
          text: '视频矩阵',
          items: [
            { text: 'NeVideoMatrix 矩阵容器', link: '/components/video-matrix' },
            { text: 'NeVideoMatrixCell 单元格', link: '/components/video-matrix-cell' },
            { text: 'NeMatrixLayoutPicker 布局选择器', link: '/components/matrix-layout-picker' },
            { text: 'NeVideoPlayer 视频播放器', link: '/components/video-player' },
            { text: 'NeStreamPlayer 实时流播放器', link: '/components/stream-player' },
          ],
        },
      ],
      '/design/': [
        {
          text: '规范',
          items: [
            { text: '分层目录与分包方案', link: '/design/分层目录与分包方案' },
            { text: 'L3 区块组件设计约定', link: '/design/L3区块组件设计约定' },
            { text: 'L4 页面级组件提取约定', link: '/design/L4页面级组件提取约定' },
          ],
        },
        {
          text: '方案与治理',
          items: [
            { text: '星云前端组件化实施与治理手册', link: '/design/星云前端组件化实施与治理手册' },
            { text: '大疆上云 API2 接入与组件库兼容方案', link: '/design/大疆上云API2接入与组件库兼容方案' },
            { text: '组件库预研报告与组件管理平台方案', link: '/design/组件库预研报告与组件管理平台方案' },
          ],
        },
        {
          text: '个人中心（L4）',
          items: [
            { text: '个人中心 L4 提取 - 实施计划', link: '/design/个人中心L4提取-实施计划' },
            { text: '个人中心接口现状与待确认清单', link: '/design/个人中心接口现状与待确认清单' },
          ],
        },
      ],
    },
    search: {
      provider: 'local',
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/Tim-LX/ctuav-nebula-ui-doc' }],
    footer: {
      message: 'MIT Licensed',
      copyright: 'Copyright © 2026 ctuav',
    },
  },
});
