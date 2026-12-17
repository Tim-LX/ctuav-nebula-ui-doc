# 组件剥离与贡献规范

> 本规范回答两个问题：① 从业务工程（wrkj-ui-6.0）把组件剥离进 nebula-ui 时，剥离到什么程度才算合格；② 一个新组件怎么在 nebula-ui 落地。
> 它是《前端组件化方案》L1–L4 判定表、《实施与治理手册》准入与红线、《分层与回流方案》剥离四步在本库的具体执行标尺。

## 一、分层判定（L1–L4）

| 层        | 定位               | 业务语义     | 数据                       | 依赖                          | 归属                                 |
| --------- | ------------------ | ------------ | -------------------------- | ----------------------------- | ------------------------------------ |
| L1 原子   | 纯 UI              | 禁止业务名词 | 仅 props                   | 仅 Element Plus + 库内部件    | 本库 `src/components/`（基础组件区） |
| L2 分子   | 单一业务语义       | 一个语义     | props 注入或自含 fetch     | L1 + 自身 api，禁跨模块深引用 | 本库 `src/components/`（基础组件区） |
| L3 有机体 | 完整业务场景       | 场景面板     | 聚合 props / emits / slots | 组装 L1/L2                    | 本库 `src/components/`（业务组件区） |
| L4 页面   | 布局 + 组装 + 注入 | 页面         | 页面级 props / 注入        | 组装 L1/L2/L3，可含布局       | 本库 `src/components/`（页面模板区） |

> **本库 L1–L4 全收**，目标是让二开方两条路都走得通：
>
> - **快**：直接拿 L3 场景面板 / L4 页面模板搭建页面（业务已包好，注入数据即可跑）；
> - **活**：用 L1/L2 自由组合自定义搭建。
>
> 分层只是**稳定性承诺与评审强度**的差别，不是"能不能入库"的差别——详见《七、L3/L4 入库护栏》。

## 六点五、分层与命名对照

| 层  | 目录                     | 组件命名    | Story 分类   |
| --- | ------------------------ | ----------- | ------------ |
| L1  | `src/components/<name>/` | `NeXxx`     | `基础组件/…` |
| L2  | `src/components/<name>/` | `NeXxx`     | `基础组件/…` |
| L3  | `src/components/<name>/` | `NeXxx`     | `业务组件/…` |
| L4  | `src/components/page-…/` | `NePageXxx` | `页面模板/…` |

> L4 统一用 `page-` 目录前缀与 `NePage*` 组件名，便于一眼区分"页面模板"与"可组合组件"；
> 这样 `gen-entry.mjs` 无需改造（仍只扫 `src/components/`），导出自动生效。

## 二、准入门槛（5 条，缺一不可）

1. **复用度**：≥2 个模块 / 场景有明确需求；
2. **通用性**：数据走 props、交互走事件、复杂内容走 slot，不绑定具体业务接口；
3. **不可替代性**：先查重——现有组件 + 配置 + 主题变量满足不了；
4. **维护归属**：收编后归本库维护；
5. **体积**：单组件产物 gzip ≤ 50KB。

> **查重是主拦截**：动手前先查 `src/components/` 是否已有类似组件。例：业务里的 `textProgress` 进度条 → 已有 `NeProgressItem`（`-99999`“无限”已外置为 `unlimited`），不要再 port 一份。

## 三、剥离四步（每个候选必经）

1. **识别**：列出组件内所有业务专属分支 / 接口 / 文案；
2. **外置**：
   - 规则 → props / 策略注入（例：密码强度 → schema）；
   - 数据 → 数据契约（组件只认契约，不认 URL）；
   - 判断 → 上移给使用方（例：“只能改自己” → `editable`）；
   - 外观 → 插槽 / 主题变量；
3. **契约化**：补齐五件套 + 类型 + 注释；
4. **回归**：在原业务场景验收，行为不变才切换。

## 四、红线（CI 校验）

- L1 源码 grep `useUserStore` / `api.` / `request(` / `localStorage` / `axios` 必须为空；
- 禁业务关键词硬编码（如 `wrkj`、`ctuav`、`userNum` 等）；命中即退回业务侧或外置为 props；
- 禁 `eval` / `new Function`；`v-html` 必须消毒（见 [XSS 防护](/guide/xss)）。

## 五、工程范式（五件套）

```
src/components/<kebab-name>/
├── index.ts                  # withInstall 包装，导出 NeXxx + default
├── <kebab-name>.stories.ts   # Story（从 nebula-ui 公共入口导入）
├── <kebab-name>.test.ts      # vitest 单测
├── src/<kebab-name>.vue      # 组件本体（defineOptions({ name })）
└── style/<kebab-name>.scss    # 独立样式（禁写进 SFC <style>，库构建会丢）
```

- 样式抽独立 `.scss` + BEM（`@include b() / e()`）+ 主题变量进 `src/styles/common/_var.scss`；
- `src/index.ts`、`style/index.ts`、`style/css.ts`、`package.json` 的 exports 均为脚本生成，新增组件后跑 `npm run gen`，勿手改；
- 每个改动配 `.changeset/*.md`；
- Prettier（semi、singleQuote、printWidth 120）用 `npm run check:prettier` 自检。

## 六、收编流水线

发现 / 提出 → 校验（五件套齐全）→ 门槛评估（复用度 / 通用性 / 查重）→ 技术评估（危险 API / 隐式依赖）→ 按规范实现 → 走合入检查 → 原业务团队验收。

## 七、L3 / L4 入库护栏

L3 / L4 带业务语义，入库后最怕把库拖成"业务应用"。因此除通用红线外，额外 7 条：

1. **零接口（最硬的一条）**：数据走 props 契约、接口走 `dataSource` 注入、交互走事件出口。
   源码 grep `api.` / `request(` / `axios` / `useUserStore` / `localStorage` 必须为空——与 L1 同等要求。
2. **不硬编码路由**：页面跳转一律走 emit / 回调（如 `navigate`），具体路由由使用方注入，禁止 `router.push('/xxx')` 写死。
3. **不内置权限判断**：权限结论由 props 传入（如 `editable`、`permissions`），组件不做"当前用户能不能"的判断。
4. **可含布局，不可绑死布局**：L4 可以提供默认布局（头部/侧边/内容），但布局结构需可 slot 覆盖或 props 关闭。
5. **主题全变量化**：颜色 / 间距 / 圆角走 `--ne-*` 与组件级 CSS 变量，行业二开整体换肤即可，不用改组件源码。
6. **体积门槛**：L1/L2 单组件 gzip ≤ 50KB；**L3/L4 放宽到 ≤ 150KB**（场景/页面级含更多资源）。
7. **稳定性分级承诺**：
   - L1/L2：API 严格冻结，破坏性变更需 major 且提前公告；
   - L3/L4：允许更快迭代（业务形态变化快），但**破坏性变更同样走 major**，并在 changeset 里写清迁移方式。

> 一句话：**L3/L4 可以"包业务"，但不能"包接口、包路由、包权限"**——这三样留给使用方，组件才跨得了行业。
