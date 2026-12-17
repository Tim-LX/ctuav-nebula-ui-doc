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
      { text: '快速上手', link: '/guide/quickstart' },
    ],
    sidebar: {
      '/guide/': [
        {
          text: '开始',
          items: [
            { text: '安装', link: '/guide/installation' },
            { text: '快速上手', link: '/guide/quickstart' },
            { text: '从零接入', link: '/guide/integration' },
            { text: '主题定制', link: '/guide/theming' },
            { text: 'XSS 防护', link: '/guide/xss' },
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
