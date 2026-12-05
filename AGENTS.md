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

## 当前结构（2.3）
- 路由：`pages/home`（书架）→ `pages/notebook`（本子列表）→ `pages/record`（卡片详情）→ `pages/editor`（表单）；另有 `search` / `settings` / `selftest` / `import`。
- 9 类元数据全部在 `common/schema.js`，**加字段/改必填只改这里**，页面与导出都读它。
- 观后感 / 读后感 / 听后感已合并成一个 `review` 类型，用 `subtype`（film/book/music）区分；老数据里的 `film/book/music` 本子由 `normalizeState` 就地转成 `review` + `notebook.kind`，记录补 `data.subtype`（**别再给 TYPES 加回三个旧键，否则老本子会被过滤掉**）。
- 卡片组件：`components/<Name>Card/<Name>Card.vue`，由 `components/RecordCard` 按类型（感想再按 kind）分发。
- 封面画风：`common/covers.js` + `components/NotebookCover`（书架与新建选择器共用）；本子可带 `notebook.coverStyle`（a/b/c，封面贴纸样式，长按本子切换）。
- 主题化 UI：`components/AppUI`（弹窗/菜单/Toast/Loading）+ `common/ui-mixin.js`（页面混入 `uiToast/uiAlert/uiConfirm/uiSheet/uiLoading`）、`components/IconBtn`（放大镜/三个点）、`components/TimePicker`、`components/ToggleSwitch`。
- 外观（2.4）：`common/themes.js` 只剩「原木」token；`common/appearance.js` 管主题色（6 套取自壁纸的配色，改 `--primary/--accent/--dialog-bg/--nav-bg`）、壁纸（`static/wallpapers`）、本子样式（`static/covers/{a,b,c}`）。页面 `:class="styleClass" :style="themeStyle"`，`.paper-lines` 绑 `wallpaperStyle`；设置页在 `pages/settings`。
- 导出：`common/export/draw.js`（指令）→ `styles.js`（各样式，感想按 kind 分发）→ `components/ExportCanvas.vue`（落图）。
- 数据：`common/store.js`（v3 原子写/迁移/备份）、`common/migrate.js`（v2→v3 + 结构归一）、`common/import.js`（导入旧备份）。
- 奶茶：`common/drinks.js`（统计/历史建议）+ `components/DrinkStats`；宠物：`common/pet.js`（遛狗两态、体重基线、曲线取点）+ `common/chart.js`（平滑曲线）；历史复选：`common/suggest.js`。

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
- **保存按钮固定在底部**：编辑页 / 导入页用 `.save-bar`（`position: fixed` + `env(safe-area-inset-bottom)`），页面容器要留 `padding-bottom: calc(180rpx + env(...))`，否则最后一栏会被挡住。不要再把保存按钮放在表单末尾。
- **横向滑动的商品行**：`scroll-view scroll-x` 里只能用 `display: inline-block`（用 flex 会滑不动），每张卡固定宽度、`white-space: normal` 让卡内文字正常换行；末尾放「＋ 加商品」卡提示可滑。
- **原生 `<switch>` 在这套配色下几乎看不见**（白圆点浮在米色底上）：布尔字段统一用 `FieldControl` 里的自绘 `.fc-toggle`，别再写裸 `switch`。
- **宠物打卡日历是两态的**：点某天 = 没有记录就建一条「遛了」，已遛改「没遛」，没遛改回「遛了」；状态存在 `data.walked`，`common/pet.js` 的 `toggleWalk` 是纯函数。日历要靠 `marks[date].state` 画绿圈/灰虚线圈。
- **体重基线存在 `notebook.meta.weightMin/weightMax`**：`normalizeState` 会保留 `kind` 与 `meta`，加字段时别只拷 id/type/title。曲线用 `common/chart.js` 的单调三次插值（贝塞尔），不要退回折线。
- **奶茶统计别在页面里算**：`common/drinks.js` 出数据，`DrinkStats` 只画；名称/店名的历史复选走 `common/suggest.js` 的 `toggleToken`（顿号拼接）。
- **改 JSON 后检查 BOM**：`manifest.json` / `pages.json` 必须无 BOM；`tools/verify-vue.ps1` 本身要带 BOM（Windows PowerShell 5.1 才认中文）。
- **自定义组件事件不要用 `tap`**：`<icon-btn @tap="...">` 会被 uni-app 当成原生事件，组件里的 `$emit('tap')` 不触发（已踩过：左上角放大镜点了没反应）。改用 `@select` 这类自定义事件名。
- **computed 按对象引用缓存**：同一个对象只改字段（如 `notebook.coverStyle`）不会触发依赖它的 computed 重算；computed 里要显式读那个字段（`nb.coverStyle`），或者整体换新对象。
- **纯净模式**：App.vue 末尾统一隐藏 `.tape/.doodle/.nbc-doodle/.nbc-charm/.jv-*`；页面里不要再加贴纸装饰（Sticker 组件保留但不再使用）。
- **`v-if` / `v-else-if` / `v-else` 中间不能插别的元素**：装饰贴纸插在条件链中间会让模板编译失败、整页白屏（已踩过：书架空白页）。装饰要放在条件链外。
- **排序模式下要隐藏右下角 ＋**，并把提示条放在 z-index 60：否则「完成」按钮与 ＋ 重叠，点完成会打开新建面板（已踩过）。
- **拖动排序用 FLIP**：改数组前后各量一次 `.slot` 的 rect，给其他卡片反向 translate + 0.18s 过渡，30ms 后清空；被拖卡片 `transition:none` 跟手。不要退回「直接换位置」。
- **主题化 UI 统一入口**：页面 `mixins: [uiMixin]` + 模板末尾 `<app-ui ref="ui" />`，用 `uiToast/uiAlert/uiConfirm/uiSheet/uiLoading`，不要再写 `uni.showModal/showActionSheet/picker`（`App.vue` 崩溃兜底除外）。
- **z-index 约定**：内容 1 / 涂鸦 2 / 悬浮 40 / 排序提示与固定栏 50–60 / 遮罩 900 / 弹层 935–940 / Loading 980 / Toast 1000。新组件别乱设更大的值。
- **组件名有连续大写时必须用 kebab 键注册**：`AppUI` 对应 `<app-ui>`，Vue 的 resolveAsset 只会尝试 `app-ui`/`appUi`/`AppUi`，`AppUI` 匹配不上 → 标签变普通元素、`$refs.ui` 永远 undefined、所有弹窗静默退回原生。页面里写 `components: { 'app-ui': AppUI }`（`TimePicker`/`IconBtn` 这类没有连续大写的不受影响）。
- **mixin 的 `components` 在 uni-app 编译器里看不到**：页面模板编译时只认页面自己的 `components`，`<app-ui>`/`<time-picker>` 等必须在页面里显式 import + 注册。
- **主题颜色只写在 CSS 里**：页面/组件样式统一 `var(--x, 默认值)`；JS 里（canvas、`covers.js`、`box-shadow`）不要用 CSS 变量，否则 canvas 拿到非法颜色。
- **主题的设计风格靠 `.style-*` class 覆盖形态**：页面根节点必须同时绑 `:class="styleClass"`；卡片/弹窗的圆角、描边、阴影统一在 `App.vue` 里用 `.style-classic|sticker|minimal|vintage .paper-card/.card-*/.ui-dialog/.ui-btn/.ui-sheet/.tp-card/.dt-card/.dialog` 覆盖，极简风还要隐藏 `.tape/.doodle/.nbc-charm`。
- **`notebook.coverStyle` 在 `normalizeState` 里要显式保留**（漏了会被保存时丢掉）；`theme.covers` 必须按本子类型 key（diary/shopping/drink/review/pet/travel/recipe/custom/todo），`NotebookCover` 会用它覆盖 `bg/ink`；不提供的类型沿用 `covers.js`。

## 约定
- UI 米白/浅黄 + 棕色点缀，手写字体，见 `docs/DESIGN.md`；不要用默认蓝紫。
- 单用户自用，不做登录、多语言、深色模式、云同步。
- 单天一条日记：日历点日期 → 有记录进详情，没有进新建。
