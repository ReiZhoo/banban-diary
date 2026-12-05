# 2.1 开发记录（2026-12-05）

> 这份文档是给「以后接手的人 / 上下文丢失后的自己」看的：**改了什么、为什么这么改、坑在哪、怎么验证**。
> 视觉与数据细节见 `docs/DESIGN.md`、`docs/DATA-V3.md`；本文件只记录这一次改版的过程性信息。

## 1. 需求范围（用户原话 13 条）

| # | 需求 | 落地结果 |
|---|---|---|
| 1 | 首页本子图片画风参考手绘插画 | 每类一套粉彩封面 + 线圈/绑带/索引贴/胶带四种装帧，纯 CSS 绘制（无图片资源） |
| 2 | 奶茶标签画风参考取货贴纸 | 打孔边、`MILK TEA`+取货号、甜度冰度打勾、店名+价格、条码+二维码、撕口 |
| 3 | 保存按钮固定在底部 | 编辑页、导入页改 `.save-bar` 固定栏 |
| 4 | 购物多个商品横向滑动 | 商品行改横向 `scroll-view`，一件一张卡 |
| 5 | 小票锯齿边太浅 | 纸色半圆压深一档底色，边缘清晰 |
| 6 | 遛狗打卡点当天切换 | 日历两态切换（绿实线圈=遛了，灰虚线圈=没遛），状态存 `data.walked` |
| 7 | 体重基线区间 + 平滑曲线 | 基线存 `notebook.meta`，图上两条横虚线 + 区间带；曲线改单调三次插值 |
| 8 | 状态卡删体重、健康事项勾选 | 健康改「预置勾选 + 自定义」，字段类型 `checks` |
| 9 | 奶茶增加统计 TAB | 频率柱状图（近 7/30 天）、名称排行、店铺排行 |
| 10 | 奶茶名/店名支持历史复选 | 输入框上方历史值，点选/取消，顿号拼接 |
| 11 | 观影票一行一票 | 感想本子列表 `rows` 一行一条 |
| 12 | 播放状态栏一行一栏 | 同上，播放器卡全宽 |
| 13 | 观/读/听后感合并成一个类型 | 新类型 `review`「感想」，小分类 film/book/music，新建记录时切换 |

## 2. 数据模型变更（重要）

### 2.1 感想三合一

- `TYPES.film / book / music` 已删除，改为一个 `TYPES.review`，字段并集 + `subtypes`：
  - `film`：名称、作者/导演、观看日期、第几次看、价格、打分、评价、类型标签（电影/剧集/动漫）
  - `book`：名称、作者/导演、阅读日期、第几次看、价格、打分、评价、类型标签（小说/非虚构/其他）
  - `music`：名称、歌手、价格、打分、评价、封面图 + 编辑页的「记录时间」
- 记录的 `data.subtype` 存 `film | book | music`；本子可带 `kind` 作为默认小分类（老本子有，新本子为空=混合）。
- `LEGACY_TYPE_ALIAS` + `resolveTypeKey()` 负责把旧类型名映射到 `review`。
- `normalizeState()` 会把旧 `film/book/music` 本子直接转成 `review` + `kind`，并给旧记录补 `data.subtype`。
  **不要把三个旧键加回 `TYPES`**：`normalizeState` 用 `TYPES` 过滤本子，加回去反而会让归一逻辑混乱。

### 2.2 宠物

- 状态卡删掉体重字段，`health` 从长文本块改成字符串数组（`kind: 'checks'`，预置项 + 自定义）。
  老数据里的块数组由 `normalizeState()` 一次性转成数组。
- 遛狗记录增加 `data.walked`（缺省视为已遛）。日历两态由 `common/pet.js` 的 `walkStateByDate` 推导。
- 体重基线存 `notebook.meta.weightMin / weightMax`（可空）。`normalizeState` 必须保留 `meta`，否则一保存就丢。

### 2.3 奶茶

- `name` / `shop` 字段加 `suggest: 'drinkNames' | 'drinkShops'`，编辑页从所有奶茶记录里聚合历史值。
- 统计不落库，全部实时算（`common/drinks.js`）。

### 2.4 列表形态

`list` 新增 `rows`（一行一条）。感想本子用它，票/书签/播放器不再挤两列。

## 3. 新增模块

| 文件 | 职责 |
|---|---|
| `app/common/covers.js` | 本子封面配色与装帧描述，书架 + 新建选择器共用 |
| `app/common/drinks.js` | 奶茶统计、频率序列、历史候选、贴纸颜色/取货号（卡片与导出共用） |
| `app/common/pet.js` | 遛狗两态纯函数、体重基线读写、体重点提取 |
| `app/common/chart.js` | 纵轴范围、单调三次插值（输出贝塞尔控制点，防止过冲） |
| `app/common/suggest.js` | 历史复选的顿号拼接/取消/判断 |
| `app/components/NotebookCover` | 手绘封面 |
| `app/components/DrinkStats` | 奶茶统计面板（频率/名称/店铺） |

## 4. 关键实现与踩过的坑

1. **easycom 在本机 HBuilderX 5.38 不生效**，所有子组件都必须显式局部注册（老坑，新组件也遵守）。
2. **原生 `<switch>` 在这套配色下几乎看不见**（白圆点浮在米色底）：布尔字段改用 `FieldControl` 的自绘 `.fc-toggle`。
3. **横向 `scroll-view` 里只能用 `inline-block`**，用 flex 会滑不动；卡内要 `white-space: normal` 才能换行。
4. **保存栏固定底部**：`.save-bar { position: fixed; bottom: 0; padding-bottom: env(safe-area-inset-bottom) }`，同时页面容器必须留 `padding-bottom: calc(180rpx + env(...))`，否则最后一栏被挡。
5. **封面组件漏传 title**：`NotebookCover` 的 `title` 是 prop，书架最初只传了 `notebook`，导致书名不显示；现在 `displayTitle = title || notebook.title`。
6. **感想本子的 `kind` 不能强行塞默认值**：`normalizeState` 早期给所有 `subtypes` 类型补默认小分类，新建的「感想」本子会被写成「观后感」封面；现在只有老数据/显式设置才保留 `kind`。
7. **`fullLabel()` 不能给宠物本子用小分类**：宠物 `kind` 是 walk/weight/status，会让书架显示成「遛狗打卡」，现在只有 `review` 才用小分类标签。
8. **导出与屏幕要同一套数据**：奶茶导出图直接复用 `drinks.js` 的贴纸色/取货号，避免屏幕上 `#222`、导出图另一个号。
9. **JSON 不能带 BOM**：`manifest.json` / `pages.json` 必须是 UTF-8 无 BOM；`tools/verify-vue.ps1` 本身要带 BOM（Windows PowerShell 5.1 才认中文）。
10. **canvas 导出必须留在视口内、canvas-id 唯一**（老坑），本次没动导出落图逻辑。

## 5. 验证方式

```powershell
# 1) 静态校验（单根元素、标签配对、组件/页面缺失、导入缺失、JSON BOM）
powershell -ExecutionPolicy Bypass -File .\tools\verify-vue.ps1

# 2) 纯逻辑单测（126 条：迁移/归一/排序/搜索/导出/校验/奶茶统计/遛狗/体重/曲线/复选）
node tools/test/run.mjs

# 3) 真机自检页：设置 → 长按「关于」卡片（24 条断言，含本次新增的感想/遛狗/体重/曲线/统计/复选）
```

真机回归清单（荣耀 CDY-AN90 / Android 10，HBuilder 基座热更新）：

- 书架封面、新建本子类型选择器、重命名/排序/删除
- 日记日历、购物横滑商品、小票锯齿、奶茶贴纸/统计/历史复选
- 宠物：点日历切换遛狗（绿/灰）、体重基线 + 平滑曲线、状态卡勾选 + 自定义
- 感想：三个小分类切换、票/书签/播放器一行一条、混合内容同本子
- 编辑页保存栏在滚动后仍可点、导入页同理
- 搜索命中感想记录、导出奶茶贴纸/影票图

## 6. 已知限制 / 后续可做

- 封面是 CSS 画的手绘风，不含原参考图里的猫/咖啡杯等插画；若要更像，需要引入图片资源或 Canvas 绘制。
- 历史复选多值时按顿号拼成一句（例：`一点点、茶百道`）。如果产品希望「只填一个 + 候选列表」，改 `FieldControl.pickSuggestion` 为单选即可。
- 感想本子新建后默认没有 `kind`（中性「感」封面）；旧本子保留各自的影/书/音封面。
- 导出图字体仍是系统字体（canvas 不读内嵌手写字体），与屏幕字体略有差异（老问题）。
- 小米 14（Android 14）尚未回归：重点看通知权限、相册写入、scoped storage。

## 7. 版本与打包

- `manifest.json`：`versionName = 2.1.0`，`versionCode = 203`，appid `__UNI__BC148BA`（不要改）。
- 证书仍是云端证书；同一 appid + 同一证书 + versionCode 递增可覆盖安装并保留数据。
- 打包步骤见 `app/BUILD.md`。
