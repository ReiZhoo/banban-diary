# 数据字典 v3（实现说明）

> 给后续维护者/AI 的实现契约。字段语义以 `docs/DATA-V3.md` 对应的需求文档（数据字典 v3）为准，这里记录**落地结构**。

## 1. 存储

| 文件（`_doc/` 下） | 内容 |
|---|---|
| `diary_data_v3.json` | `{schemaVersion:3, savedAt, notebooks[], records[]}` |
| `diary_data_v3.bak` | 上一次写入前的 v3 |
| `diary_data_v3.tmp` | 写入中临时文件，成功即删 |
| `diary_data.json` | 旧版（v2）只读，迁移后原样保留 |
| `diary_data_v2_backup_<yyyyMMdd_HHmmss>.json` | 迁移前自动复制的旧文件 |
| `images/` | 图片文件，记录中存相对路径 `_doc/images/…` |

写入策略：`saveState` 串行化 → 写 `.tmp` → 读回校验 → 旧 v3 存 `.bak` → 用同一份文本覆盖 v3 → 删 `.tmp`。任何一步失败都不阻断页面（镜像还在 storage），下次启动读 `.bak` 兜底。

## 2. 数据结构

```js
{
  schemaVersion: 3,
  savedAt: 1796…,
  notebooks: [
    {
      id: 'nb_x', type: 'diary|shopping|drink|review|pet|travel|recipe|custom|todo',
      title: '本子名', order: 0, createdAt: ISO,
      kind: 'film|book|music',      // 仅 review：本子默认的感想小分类，可空（空=混合）
      meta: { weightMin: 5, weightMax: 5.6 } // 仅 pet：体重基线，可空
    }
  ],
  records: [
    {
      id: 'rec_x',
      notebookId: 'nb_x',
      createdAt: ISO, updatedAt: ISO,
      occurredAt: ISO,          // 列表排序 / 卡片日期
      data: { …类型字段… },      // review 用 data.subtype 存 film/book/music；pet 存 walk/weight/status
      legacy: { mood, weather, entries } // 仅迁移来的日记有，不参与显示
    }
  ]
}
```

- 日期时间字段统一存 **ISO 字符串**；唯一例外是 `diary.date`，存本地 `'YYYY-MM-DD'`。
- `occurredAt` 由 `resolveOccurredAt()` 从类型时间字段推导（日记=当天 0 点，旅行=最早地点时间，感想按 kind 取 watched_at/read_at，其余见 `schema.js`）。
- 长文本字段统一为块数组：`[{t:'text',v:'…'},{t:'img',v:'_doc/images/x.jpg'}]`，由 `common/blocks.js` 读写。
- 宠物状态卡的 `health` 是字符串数组（预置项 + 自定义），老数据的块数组由 `normalizeState` 转一次。
- 宠物打卡的 `walked` 是布尔（缺省视为已遛）。

## 3. 类型注册表（`common/schema.js`）

每个类型：`label / list / exportMode / card / cover / fields / subtypes?`。

- `list`：`calendar`（日记）、`checkin`（宠物）、`todo`、`thumbs`（购物/奶茶/旅行/食谱/自定义）、`rows`（感想：一行一条）
- `exportMode`：`single` / `route`（旅行）/ `list`（待办）
- `subtypes`：宠物（walk/weight/status）与感想（film/book/music）；带 `subtypes` 的类型会按小分类过滤字段、覆盖必填
- 字段：`{key,label,kind,required,options?,optionsBySubtype?,dateOnly?,itemFields?,placeFields?,suggest?}`，
  `kind ∈ text|longtext|number|money|datetime|select|multi|checks|rating|image|images|bool|items|places|pairs`
  - `checks`：勾选项数组（`options` 预置 + 输入框自定义）
  - `text` + `suggest:'drinkNames'|'drinkShops'`：编辑页给出历史候选，可多选（顿号拼接）
- 旧类型名 `film/book/music` 由 `resolveTypeKey` / `LEGACY_TYPE_ALIAS` 映射到 `review`，**不要再往 TYPES 里加三个键**
- 必填校验：`validateRecord(typeKey, data, subtype)`；宠物/感想按 `subtypes[x].required` 覆盖
- 空值判定：`isEmptyValue` 等价逻辑在 `validateRecord` 内；渲染侧用 `card-helpers.hasText/hasBlocks`

## 4. 迁移（`common/migrate.js`）

1. 读 `diary_data.json`（或 storage 镜像 `entries_mirror`）。
2. 按旧 `date` 分组，组内按 `time` 升序；同一天多条**合并为一条**：文本块 + 图片块依次拼接。
3. 旧 `mood/weather` 放进 `record.legacy`，不显示。
4. 建一个 `{type:'diary', title:'日记本'}` 本子；记录 `createdAt` 沿用旧值，`occurredAt` 由日期 + 时间合成。
5. 先复制 v2 备份，再写 v3；失败删掉半成品 v3，保留 v2，界面提示重试/导出。
6. 全新安装：建一个空「日记本」。

`normalizeState()` 负责补全结构（缺 id/order/occurredAt 的旧 v3 也能读），页面不用到处判空。它同时做三件迁移：

1. 旧 `film/book/music` 本子 → `type:'review'` + `kind`，记录补 `data.subtype`；
2. 状态卡的 `health` 块数组 → 字符串数组；
3. 保留 `notebook.kind` 与 `notebook.meta`（体重基线）。

## 5. 导出（`common/export/`）

- `draw.js`：`createPainter` 生成指令（text/line/rect/image/star），`paint` 在 canvas 执行，`scaleOps` 处理超长缩放；文字宽度用 `measureText` 估算（CJK 1em）。
- `styles.js`：各类型导出渲染（感想按 `data.subtype` 分到票/书签/播放器）；旅行走 `layoutRoute` 整图，待办另有 `buildTodoList` 整张清单。
- `index.js`：`collectImages` 收集图片，`buildForRecord` / `buildForTodoList` 生成指令。
- `components/ExportCanvas.vue`：离屏 canvas → `getImageInfo` 预读图片比例 → 绘制 → `canvasToTempFilePath` → 相册/系统分享。
- 空字段在布局阶段就不产生指令，因此导出图不会出现空行。

## 5.1 新功能的数据位置（2.1）

| 功能 | 数据 | 纯函数 |
|---|---|---|
| 遛狗两态 | `data.walked` | `common/pet.js: toggleWalk / walkStateByDate` |
| 体重基线 | `notebook.meta.weightMin/weightMax` | `normalizeWeightRange / weightRangeOf` |
| 体重平滑曲线 | — | `common/chart.js: smoothSegments / axisRange` |
| 奶茶统计 | 由记录实时算 | `common/drinks.js: drinkStats / dailySeries` |
| 奶茶历史候选 | 由记录实时算 | `drinkSuggestions` |
| 历史复选拼接 | `data.name / data.shop`（顿号分隔） | `common/suggest.js: toggleToken` |
| 封面画风 | — | `common/covers.js: coverOf / coverOfNotebook` |

## 6. 导入旧版备份（`common/import.js` + `pages/import`）

用于「签名变更导致必须卸载重装」的一次性迁移：

- `parseBackup(text)` 支持三种输入：旧版 `{savedAt, entries:[...]}`、`entries` 数组、新版 v3 `{schemaVersion:3, notebooks, records}`。
- `mergeBackup(state, parsed)` 不覆盖现有数据：
  - v2 → 复用 `migrateV2` 后生成新本子「旧版导入 YYYY-MM-DD」，记录全部挂到该本子；
  - v3 → 本子与记录换新 id 后追加，保留标题与字段。
- 入口：设置 → 数据 → 导入旧版备份；支持「从剪贴板读取」「从下载目录选」「手动粘贴」。
- 已知限制：JSON 只含图片路径，不含图片文件；卸载重装后旧照片无法恢复。

## 7. 自检

- 设置页长按「关于」→ 自检页，跑迁移夹具、待办排序、路线布局、校验、正文块、日期换算。
- 仓库根 `tools/verify-vue.ps1` 做静态校验（单根元素、组件/页面缺失、导入缺失等）。
