# Agent 须知

## 必读指针
- 意图 / 规则 → `docs/brief.md`
- 技术决策 → `docs/ARCHITECTURE-SPINE.md`
- 数据字典 v3 / 迁移 / 导出 → `docs/DATA-V3.md`
- 视觉规范 → `docs/DESIGN.md`
- 交互流程 → `docs/EXPERIENCE.md`
- 打包出包 → `app/BUILD.md`

## 两个端
- `app/`：**当前主线**，uni-app（Vue 2）安卓工程，存储 v3 JSON 文件。
- `web/diary.html`：单文件网页版，**已冻结**，不再加功能；不要为了「两端一致」改它。

## 当前结构（2.0）
- 路由：`pages/home`（书架）→ `pages/notebook`（本子列表）→ `pages/record`（卡片详情）→ `pages/editor`（表单）；另有 `search` / `settings` / `selftest`。
- 11 类元数据全部在 `common/schema.js`，**加字段/改必填只改这里**，页面与导出都读它。
- 卡片组件：`components/<Name>Card/<Name>Card.vue`，由 `components/RecordCard` 按类型分发。
- 导出：`common/export/draw.js`（指令）→ `styles.js`（各样式）→ `components/ExportCanvas.vue`（落图）。
- 数据：`common/store.js`（v3 原子写/迁移/备份）、`common/migrate.js`（v2→v3 纯函数）、`common/import.js`（导入旧备份）。

## 命令与陷阱
- 改完必须跑 `tools/verify-vue.ps1`（单根元素、标签配对、H5 标签、字面 `</script>`、`@/` 导入、页面/组件缺失、双份字体）。
- **不要引入 npm 依赖/构建工具**：没有 Node 构建链，靠 HBuilderX 云打包。
- Vue 2 `<template>` 只能一个根元素，否则真机整页白屏；`App.vue` 的 `onError` 弹窗不要删。
- 字体两路都要留：`app/static/` 与 `app/common/fonts/` 的 ttf 缺一不可。
- 长文本用块模型（`common/blocks.js`），不要在页面里直接存字符串；旧数据读取前先 `normalizeBlocks`。
- 空字段规则是产品硬要求：卡片和导出渲染都必须经过 `hasText/hasBlocks` 判断，不渲染空行、不显示字段名。
- 导出 canvas 尺寸上限 5000px，超出按比例整体缩小（`scaleOps`）；绘制调用全部包了 try/catch，单条指令失败不影响整图。位置与 canvas-id 的坑见下两条。
- 图片路径：记录里存 `_doc/images/…`，显示/导出前用 `resolvePath` 换算；`getImageInfo` 预读比例后再排版。
- 数据文件 `diary_data.json`（v2）**只读**，迁移只写 `diary_data_v3.json`；不要在旧文件上覆盖写。
- 新建/编辑一律走 `pages/editor` 的 schema 驱动表单，不要为单个类型复制页面。
- **本机 HBuilderX 5.38 的 easycom 不生效**：编译产物里只有 `<month-calendar>` 之类标签、没有组件定义，页面会渲染成空壳。而且不能在 `main.js` 里用 `Vue.component` 动态注册（会让 uni-app 视图层编译器 `parseComponents` 直接报错、整页白屏）。所有子组件必须在页面/组件自己的 `components: { ... }` 里显式局部注册。
- **导出 canvas 必须留在视口内**（`position: fixed; left: 0; top: 0; opacity: 0.01; z-index: -1`），放到屏幕外 App 端会裁掉，导出图是纯白；每个页面实例的 `canvas-id` 要唯一（页面栈里可能有多个）。
- **模板里异步加载的对象必须判空**：`notebook`、`record` 首次渲染时是 `null`，直接写 `{{ notebook.title }}` 会在渲染期抛错，被 `App.vue` 的 `onError` 捕获成「页面出错了」弹窗（已踩过：点任何本子都报错）。统一写 `{{ notebook ? notebook.title : '' }}` 或放在 `v-if` 里。
- **`hasText()` 必须能判断数字/布尔**：体重、时长、数量、花费是 `number`，只按字符串判断会被当成空值，卡片上整项消失（已踩过：宠物状态卡不显示体重、小票不显示数量）。
- **App 端裸 `<input>` 要给显式高度**：只写 padding/font-size 时原生输入层可能只有几像素高，点不到、字被裁（已踩过：搜索框）。统一 `height: 88rpx`。
- **待办列表点整行要能进详情**：`NoteListCard` 根节点 emit `open`，勾选框用 `@click.stop` 只切换完成状态，否则待办记录无法编辑/删除。

## 约定
- UI 米白/浅黄 + 棕色点缀，手写字体，见 `docs/DESIGN.md`；不要用默认蓝紫。
- 单用户自用，不做登录、多语言、深色模式、云同步。
- 单天一条日记：日历点日期 → 有记录进详情，没有进新建。
