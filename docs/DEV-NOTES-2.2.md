# 2.2 开发记录（2026-12-05）

> 这一版是**界面与交互打磨**，不改数据模型。给后面接手的人：改了什么、为什么、坑在哪、怎么验证。
> 视觉规范见 `docs/DESIGN.md`，数据字典见 `docs/DATA-V3.md`。

## 1. 需求（用户原话 7 条）

| # | 需求 | 落地 |
|---|---|---|
| 1 | 书架本子太肥，改瘦一点的比例 | 书架改 3 列，封面改为竖长比例（约 0.74），内部标签/胶带等同步缩小 |
| 2 | 搜索键全局移到左上角、放大镜样式 | 新增 `IconBtn`（纯 CSS 放大镜）；书架与本子页左上角 |
| 3 | 设置键全局移到右上角、三个点样式 | 同组件 `type="more"`，书架与本子页右上角（本子页也补了设置入口） |
| 4 | 封面文字可改（放在改本子名那里） | 本子新增 `coverText`；改名弹窗多一个「封面字」输入（最多 2 字） |
| 5 | 拖动排序僵硬、不连贯、不跟手 | 重写拖拽：跟手位移 + FLIP 补间动画 + 松手保存顺序 |
| 6 | 优化全局 UI，默认弹窗/时间选择等换成主题样式 | 新增 `AppUI`（确认/提示/操作菜单/Toast/Loading）、`TimePicker`、`ToggleSwitch`、`DateTimeField` 改为自绘日历 + 时间选择；所有页面接入 |
| 7 | 优化图层（顺序、透明度） | 统一 z-index 层级（见下），封面内部层叠、遮罩/弹窗/Toast 分层 |

## 2. 新增组件

| 文件 | 作用 |
|---|---|
| `components/AppUI/AppUI.vue` | 主题化弹窗（confirm/alert）、底部操作菜单、轻提示、加载遮罩；返回 Promise |
| `common/ui-mixin.js` | 页面混入：注册 `<app-ui>`，提供 `uiToast/uiAlert/uiConfirm/uiSheet/uiLoading/uiHideLoading`，没挂组件时自动退回 `uni.*` |
| `components/IconBtn/IconBtn.vue` | 顶栏图标：`search`（放大镜）/ `more`（三个点），纯 CSS |
| `components/TimePicker/TimePicker.vue` | 主题化时间选择：小时/分钟横向候选 + ±1 分钟微调 |
| `components/ToggleSwitch/ToggleSwitch.vue` | 主题化开关（替代原生 `switch`） |

`DateTimeField` 不再用原生 `picker`：日期用 `MonthCalendar` 弹层，时间用 `TimePicker`。

## 3. 书架与封面

- 3 列布局：`.slot { width: 31.6%; margin-right: 1.4% }`，`.slot:nth-child(3n) { margin-right: 0 }`。
- 封面比例：`NotebookCover` 高度 300rpx、宽度约 220rpx（竖长），标签、胶带、挂饰、贴纸同步缩小。
- 封面字：`notebook.coverText`（1–2 个字符，`normalizeCoverText` 去空格并截断）。
  `coverOfNotebook()` 会用 `coverText` 覆盖类型默认字（记/购/茶…）。
  **注意**：`NotebookCover` 的 computed 必须显式读 `nb.coverText`，否则只改同一个对象不会重算（踩过：数据已保存但封面不刷新）。

## 4. 拖动排序（FLIP + 跟手）

- 进入方式：长按本子 → 菜单「拖动排序」。
- 触摸开始：用 `uni.createSelectorQuery` 量出 `.slot` 的网格（起点、单元宽高），记录手指相对格心的抓取偏移。
- 移动中：`目标格 = 手指位置换算的 row/col`；当目标格变化时先量旧位置，改数组顺序，下一帧量新位置，
  给其他卡片设置反向 `translate3d` + `transition: transform .18s`，30ms 后清空 → 平滑补间（FLIP）。
- 被拖卡片：`translate3d(手指-格心) scale(1.05) rotate(-1.2deg)`、`transition:none`、`z-index:30`，始终在手指下。
- 松手：按当前数组顺序写回 `order` 并保存。
- 排序模式下会隐藏右下角 ＋ 按钮，提示条 `z-index:60`，避免挡住「完成」（踩过：＋ 按钮与提示条重叠，点完成打开了新建面板）。

## 5. 主题化 UI 与图层

页面用法：

```js
import uiMixin from '@/common/ui-mixin.js'
export default { mixins: [uiMixin] }
```

```html
<app-ui ref="ui"></app-ui>
```

```js
this.uiToast('已保存')
this.uiConfirm({ title, content, confirmText, danger: true }).then(ok => {})
this.uiSheet({ title, items: [{ label: '删除', danger: true }] }).then(i => {})
this.uiLoading('处理中') / this.uiHideLoading()
this.uiAlert({ title, content })
```

z-index 层级（固定约定，新组件照此）：

| 层 | z-index |
|---|---|
| 纸张纹理 `.paper-lines` | 0 |
| 页面内容 `.screen` | 1 |
| 涂鸦 `.doodle` | 2 |
| 悬浮按钮 `.fab` | 40 |
| 排序提示 / 固定保存栏 | 50–60 |
| 主题弹窗遮罩 `AppUI` / 选择器底部面板 | 900 |
| 日期选择 / 时间选择 / 改名弹窗 | 935–940 |
| 加载遮罩 | 980 |
| Toast | 1000 |

## 6. 踩过的坑

1. **自定义组件的事件名不要用 `tap`**：`<icon-btn @tap="...">` 在 uni-app 里会被当成原生事件，`$emit('tap')` 不触发；改成 `@select` 后正常。
2. **computed 缓存按对象引用**：改 `notebook.coverText` 不会让 `coverOfNotebook(nb)` 重算，必须在 computed 里读一次该字段。
3. **排序提示条与 ＋ 重叠**：排序模式隐藏 ＋，否则点「完成」会点到新建。
4. **原生 `switch`/`picker`/`showModal`/`showActionSheet` 与主题不搭**：统一走 `AppUI` / `ToggleSwitch` / `TimePicker` / 自绘日历。
5. 覆盖层统一在页面根节点内（`position: fixed`），`<app-ui>` 放在页面模板末尾即可，无需全局挂载。
6. `App.vue` 的崩溃/迁移失败提示仍用原生 `showModal`（没有页面实例可用，属保底路径）。

## 7. 验证

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\verify-vue.ps1
node tools/test/run.mjs          # 132 条（新增封面字 6 条）
```

真机（荣耀 CDY-AN90）已验：

- 书架 3 列竖长封面、左上放大镜、右上三个点
- 长按 → 主题菜单；改名字 + 封面字（封面即时更新）
- 拖动排序：跟手、其他卡片补间、松手保存（购物从第 1 位拖到第 3 位）
- 设置页自绘开关、主题时间选择器
- 日记日期选择弹层（`MonthCalendar`）

## 8. 版本

- `versionName = 2.2.0`，`versionCode = 204`（appid 与证书不变，可覆盖安装）。
