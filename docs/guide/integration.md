# 从零接入

本指南面向**第一次把 nebula-ui 接入自有系统**的同学，从安装到跑通一个完整业务组件，按顺序走完即可。

## 开始前的准备

- **技术栈**：Vue 3.4+（组件库基于 Vue 3 `<script setup>` 与 TS 编写）
- **Peer 依赖**：`element-plus`（库内复用了 EP 组件，需自行安装并引入其样式）
- **构建工具**：Vite（推荐），需支持 ESM 与 CSS 按需引入
- **可选**：`unplugin-vue-components`（自动按需引入时用）

```bash
npm install @ct-uav/nebula-ui
npm install vue@^3.4.0 element-plus
```

## 第一步：引入组件

三种方式选一种，详见[快速上手](./quickstart)。新项目推荐**自动按需引入**：

```ts
// vite.config.ts
import Components from 'unplugin-vue-components/vite';
import { NebulaUIResolver } from '@ct-uav/nebula-ui/resolver';

export default {
  plugins: [Components({ resolvers: [NebulaUIResolver()] })],
};
```

之后模板中直接用 `<ne-stat-card />`，组件与样式自动引入，未用到的会被 tree-shake。

## 第二步：引入样式与主题

```ts
// 完整引入
import '@ct-uav/nebula-ui/styles/index.css';
```

样式体系是**双层变量**：

- `--ne-*`：本库主题变量（主色 `#004fe7`、文字、边框、背景、字号…）
- 组件级变量：每个组件还有自己的 token（如 `--ne-personal-center-package-panel-bg`），可单独覆盖某个组件而不影响全局

换肤只需覆盖 `--ne-*`，例如改成青色主色：

```css
:root {
  --ne-color-primary: #00b4b4;
}
```

> 库内组件复用了 Element Plus 组件，`src/styles/root.scss` 已用 `:root:root`（0,2,0 特异性）把 `--el-*` 桥接到 `--ne-*`，
> 因此 EP 组件会跟随本库主题，无需你单独配置 EP 主题，也不受两边的 CSS 加载顺序影响。

暗黑模式：

```ts
import '@ct-uav/nebula-ui/styles/dark/css-vars.css';
document.documentElement.classList.add('dark');
```

## 第三步：第一个页面（基础组件）

```vue
<script setup lang="ts">
import { NeStatCard } from '@ct-uav/nebula-ui';
</script>

<template>
  <ne-stat-card title="飞行次数" :value="128" unit="次" />
</template>
```

基础组件（L1）是纯展示原子，数据全部走 `props`，交互走事件，不含任何接口调用。

## 第四步：接入业务组件（以个人中心为例）

业务组件（L3）自带完整的 UI 与流程编排，但**不内置任何接口调用**——数据由你注入，接口由你实现。

### 1. 准备数据契约

```ts
import type { PersonalCenterData } from '@ct-uav/nebula-ui';

const data: PersonalCenterData = {
  userName: '张伟',
  nickName: '星云运维',
  roleName: '管理员',
  deptName: '无人科技有限公司 · 数据与平台组',
  createTime: '2024-06-18',
  flyStats: { count: 128, mileage: 3456.7, hours: 86 },
  accounts: [
    { label: '手机号码', value: '137****4145', icon: 'wrkj wrkj-phone' },
    { label: '邮箱', value: 'zhang***@wrkj.com', icon: 'wrkj wrkj-email' },
    { label: '账户密码', value: '已设置', icon: 'wrkj wrkj-lock' },
  ],
  // 当前账户原始信息（用于验证弹窗判断可用的验证方式）
  account: { email: 'zhangwei@xxx.com', phonenumber: '137****4145' },
  companyName: '无人科技有限公司',
  packageName: '基础套餐',
  packageItems: [{ title: '已添加用户数', used: 37, total: 100, unit: '人' }],
};
```

### 2. 注入接口（dataSource）

想让「更改手机号 / 邮箱 / 密码」跑通完整流程，注入 `accountDataSource` 三个函数：

```ts
const accountDataSource = {
  // 发送验证码（失败直接 throw，组件会提示错误信息）
  async sendCode(type: 'email' | 'mobile' | 'newEmail' | 'newMobile') {
    await api.sendCode(type);
  },
  // 校验验证码 / 密码；协议解码由你实现，组件只认 ok + checkUuid
  async verify(params) {
    const res = await api.checkVerification(params);
    return { ok: res.passed, checkUuid: res.checkUuid };
  },
  // 最终提交（验证码校验 + 更新接口都在你这里完成）
  async submit(data) {
    await api.updateAccount(data);
  },
};
```

### 3. 渲染

```vue
<template>
  <ne-personal-center
    :data="data"
    :editable="true"
    :account-data-source="accountDataSource"
    @account-changed="refresh"
  />
</template>
```

点击账户「更改」后，组件内部自动跑通：**身份验证弹窗 → 绑定新信息弹窗 → 提交**，成功后抛出 `account-changed`，你在这里刷新数据即可。

> 不传 `accountDataSource` 时，组件只抛 `account-action` 事件，弹窗由你自己实现——两种用法都支持。

## 两条二开路径

组件库 L1–L4 全部可用，你可以按需要选：

| 路径       | 用什么                        | 适合                                 |
| ---------- | ----------------------------- | ------------------------------------ |
| **自建**   | L1 原子 + L2 分子             | 交互/视觉要深度定制，从零拼装        |
| **直接用** | **L3 场景面板 / L4 页面模板** | 快速搭页：业务已包好，注入数据即可跑 |

L3/L4 的定位是「**包业务，不包接口**」——场景流程、弹窗编排、布局都已在组件内，但**接口调用、路由跳转、权限判断**全部留给你注入（见《剥离与贡献 · L3/L4 入库护栏》）。

例如 `NePersonalCenter`（L3）已经内置了章节导航、账户管理、证书、套餐面板以及完整的「更改手机号/邮箱/密码」改绑流程，你只需：

```vue
<ne-personal-center :data="data" :account-data-source="accountDataSource" />
```

想换行业只需替换数据与三个接口函数，组件源码不用动。

## 第五步：统一事件出口（subscribe）

除了在模板上逐个绑 `@事件`，库内组件还会把事件同步广播到**统一的事件总线**，用一个入口订阅所有组件事件：

```ts
import { nebulaEventBus, nebulaEventNames } from '@ct-uav/nebula-ui';

// 订阅（事件名规范：模块:动作）
nebulaEventBus.subscribe('personal-center:account-action', ({ item, index }) => {
  console.log('点击了账户更改', item, index);
});

// 取消订阅
const off = nebulaEventBus.subscribe('personal-center:account-changed', refresh);
off(); // 或 nebulaEventBus.unsubscribe('personal-center:account-changed')
```

已开放的事件名（`nebulaEventNames` 常量）：

| 事件名                                   | 时机                                   |
| ---------------------------------------- | -------------------------------------- |
| `personal-center:confirm-nickname`       | 确认修改昵称                           |
| `personal-center:cancel-nickname`        | 取消修改昵称                           |
| `personal-center:account-action`         | 点击账户「更改」                       |
| `personal-center:real-name-verification` | 点击实名认证条目（独立能力，由你接入） |
| `personal-center:account-changed`        | 账户改绑成功                           |
| `personal-center:upload-certificate`     | 点击上传证书                           |
| `personal-center:upgrade-package`        | 点击升级套餐                           |
| `personal-center:view-package`           | 点击查看完整权益                       |

事件名规范：`模块:动作`。新增组件接入总线时沿用此规范并补充到 `nebulaEventNames`。

## 常见问题

- **`window.FH2` 那种用法在哪里？**
  本库是 npm 组件库（不是运行时脚本 + 微前端挂载），组件作为 Vue 组件参与你的构建，能 tree-shake、能锁版本、TS 类型完整。若你的系统不是 Vue 技术栈，需要另做适配层。

- **组件里的弹窗被父级容器裁剪了？**
  弹窗类组件（验证/绑定弹窗）已开启 `append-to-body`。请避免给它们的**上层容器**设置 `transform`、`filter`、`will-change: transform`、`contain: paint`——这些会形成新的包含块，导致 `position: fixed` 降级而被裁剪。

- **按钮/主题色是 Element Plus 默认的浅蓝？**
  确认引入了 `nebula-ui/styles/index.css`（含 `--el-*` 桥接）。桥接使用 `:root:root` 特异性，不受 EP 样式加载顺序影响。

- **字体图标不显示？**
  业务代码里直接用 `wrkj` 图标类名时，单独引入图标样式：`import '@ct-uav/nebula-ui/iconfont';`

- **TypeScript 类型怎么拿？**
  组件与数据契约类型均从包根具名导出：`import type { PersonalCenterData, AccountChangeDataSource } from '@ct-uav/nebula-ui';`
