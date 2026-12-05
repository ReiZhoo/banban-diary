# 交接：新增「水彩手账」主题（复制给开发 App 的 Agent）

> 用法：把下面「给开发 Agent 的提示词」整段复制，作为第一条消息发给开发 Agent。
> 它已经包含风格依据、完整色板、色值校验结果和接线注意事项，对方不需要再回头问。

---

## 给开发 Agent 的提示词（从这里开始复制）

你是「斑斑的日记」App 的开发 Agent。请为 App **新增一个主题皮肤**，主题以我提供的参考图和已出的 UI 图为准。

### 0. 先读这些项目文档（务必先读，按项目约定做）

- `docs/THEME-SPEC.md`：主题规范（16+2 个 token、style 字段、对比度红线、验收清单）
- `app/common/themes.js`：现有主题注册表（`THEMES` 数组结构、`themeStyleOf` 的变量映射）
- `docs/UI-IMAGE-BRIEF.md`：本次 UI 出图的规格说明

项目背景：uni-app / Vue 2、纯离线手账日记 App。新增主题**不改页面代码**——只需往 `app/common/themes.js` 的 `THEMES` 数组加一条，设置页会自动出现色板并可切换。颜色通过 CSS 变量下发，禁止给单个元素写死颜色。

### 1. 风格依据（这是本次新主题的灵魂，请严格对齐）

一句话风格判断：**日系手绘水彩／彩铅手账贴纸风**——暖白纸底、深墨棕不规则手绘描边、低饱和马卡龙粉彩平涂带轻微水彩晕染，波点／和纸胶带／小猫／星星装饰母题，整体明亮温柔。

参考图（画风来源，请以图为准，下面两个路径任选一个能打开的即可）：
- `参考图1`（手绘水彩本子九宫格：黄/绿/棕/粉本子、波点底、猫脸、串珠挂链）：
  - `C:/Users/陈斑斑/xwechat_files/wxid_qf9fcne6lz6f22_de2f/temp/RWTemp/2026-12/604212ecbf5280c3b15d88f1ff1b8c69/37f9248c2a92787280d99f1364a0c7b3.jpg`
- `参考图2`（手绘贴纸墙：大量小本子、兔子、星星、胶带，粉彩平涂+细墨线）：
  - `C:/Users/陈斑斑/xwechat_files/wxid_qf9fcne6lz6f22_de2f/temp/RWTemp/2026-12/604212ecbf5280c3b15d88f1ff1b8c69/89f5047d2e09c9846662f3e498075522.jpg`

三条必须遵守的画风规则：
1. 描边用深墨棕不用纯黑，线宽略不均、带手绘抖动感，转角圆润不锐利。
2. 上色平涂为主、叠加轻微水彩晕染与纸张纹理；不要渐变、投影、Material 或荧光色。
3. 装饰母题限定手账元素（波点底纹、和纸胶带、贴纸、星星、小猫、标签牌）。

已出 UI 图（风格标杆，请对照）：
- `app/static/ui/candy/pages/home.png`（书架：3 列×2 行 6 本子 + 放大镜 + 三点 + 加号）
- `app/static/ui/candy/pages/notebook.png`（内页：页签 + 记录卡 + 输入框 + 加号）
- `docs/ui-preview/dialog-overview.png`（弹窗整屏效果稿）

### 2. 要交付的主题对象

新增主题 id 建议 `watercolor`（水彩，小写英文），name「水彩」，desc 一句话「暖纸手绘 + 马卡龙粉彩」。

**完整色板（已做 WCAG 对比度校验，可直接用）：**

| Token | 建议值 | 说明 |
|---|---|---|
| `bg` | `#FBF8F2` | 页面底（暖白纸） |
| `bgSoft` | `#F4EFE2` | 次级底（输入框） |
| `card` | `#FDF8E8` | 卡片纸 |
| `cardSoft` | `#FFFDF5` | 更浅纸面 |
| `ink` | `#5B4636` | 正文（深墨棕） |
| `inkStrong` | `#3E2E24` | 标题 |
| `inkSoft` | `#8A7867` | 次要字 |
| `muted` | `#C9B9A6` | 占位字 |
| `line` | `#D9C9B4` | 描边 |
| `lineSoft` | `#EDE4D6` | 分隔线 |
| `primary` | `#9A6740` | 主强调（可可棕，按钮/选中） |
| `primaryInk` | `#FBF8F2` | 主色上的字 |
| `accent` | `#F3AFC7` | 点缀（樱花粉，胶带/标签） |
| `green` | `#7FD1C1` | 辅助绿（薄荷） |
| `danger` | `#C4684E` | 危险（加深珊瑚，与 accent 可区分） |
| `tape` | `rgba(243,175,199,0.38)` | 胶带半透明 |
| `paperLine` | `rgba(154,120,103,0.10)` | 纸张横线 |
| `mask` | `rgba(60,40,30,0.38)` | 弹窗遮罩 |
| `navBg` | `#9A6740` | 导航栏背景 |
| `navText` | `#FBF8F2` | 导航栏文字 |

对比度实测（已达标，不要随意调浅）：`ink/card` 8.33、`inkSoft/card` 3.98、`primary/bg` 4.51、`primaryInk/primary` 4.51。`accent`/`green` 很浅，只做点缀色块，**不要用作文字色**。

**9 类本子封面配色（可选，建议提供以呼应主题）：**

```js
covers: {
  diary:    { bg: '#E4EA5B', ink: '#5B4636' },  // 柠檬黄
  shopping: { bg: '#B9DCEB', ink: '#4A6B7D' },  // 天蓝
  drink:    { bg: '#F3AFC7', ink: '#8A4F68' },  // 樱花粉
  review:   { bg: '#D5C3E8', ink: '#6A5580' },  // 淡紫
  pet:      { bg: '#F0A08E', ink: '#8A4E3E' },  // 珊瑚
  travel:   { bg: '#7FD1C1', ink: '#3F7A6E' },  // 薄荷
  recipe:   { bg: '#F6E9B8', ink: '#8A6A2E' },  // 奶油
  custom:   { bg: '#E3DED6', ink: '#6B5E4F' },  // 灰纸
  todo:     { bg: '#D5C3E8', ink: '#6A5580' }   // 淡紫
}
```

**style 选型：** 本主题气质最接近现有 `classic`（手绘不规则圆角 + 波点封面 + 保留胶带 + soft 阴影），**直接复用，不需要新写 CSS variant**：

```js
style: { id: 'classic', coverDeco: 'keep', coverShape: 'hand', coverTexture: 'dots', cardShape: 'hand', tape: true, shadow: 'soft' }
```

### 3. 接线注意事项（重要，别踩坑）

1. **CSS 主题与图片皮肤层是两套机制，不要混为一谈。** 本次「新增主题」主任务是往 `themes.js` 加 CSS 色板主题。图片皮肤层（`app/common/ui-assets.js` + `app/components/UiArt/UiArt.vue`）是另一回事。
2. 图片皮肤层现状：`app/static/ui/candy/pages/home.png` 和 `notebook.png` 已经在 `ui-assets.js` 的 `pages` 里登记生效（全屏底图 `widthFix`，文字由代码叠加）。**如果你新增的 `watercolor` 主题要走图片皮肤层，需要把 `ui-assets.js` 里的 `BASE` 改到新主题目录，并把图片复制过去**；否则保持 candy 不动。
3. `dialogs/confirm.png` **不要直接登记**——代码里它是铺在确认框小球面上的 `scaleToFill` 小纸面图，而 `docs/ui-preview/dialog-overview.png` 是整屏效果稿，尺寸不匹配会被压缩错乱。需要接线时另出一张透明的确认框纸面图再登记。

### 4. 硬性约束（不满足会被打回）

- 只做浅色主题；不要纯黑 `#000`、纯白 `#FFF`；不要 Material 默认蓝紫、荧光色、纯饱和红。
- 对比度：`ink/card` ≥ 4.5、`inkSoft/card` ≥ 3.5、`primary/bg` ≥ 3、`primaryInk/primary` ≥ 4.5；`danger` 与 `accent`/`green` 要能区分。
- `tape` 透明度 0.3–0.45，别盖住文字。
- **不改信息架构、交互、文案；不加新页面、新功能；不引入新字体**。
- 危险操作（删除）在主题下仍然是「红」，不能与点缀色混淆。

### 5. 验收清单

- [ ] 18 个 token 全部给全，无空值，对比度达标
- [ ] 主题写入 `app/common/themes.js` 的 `THEMES`，设置页能看到并切换
- [ ] 书架 / 本子内页 / 编辑 / 记录详情 / 设置 / 导入 / 搜索 7 个页面在新主题下协调
- [ ] 弹窗 / 操作菜单 / 时间选择 / 开关一致
- [ ] 运行 `tools/verify-vue.ps1`（需先 `Set-ExecutionPolicy -Scope Process Bypass`）与 `node tools/test/run.mjs`，均通过
- [ ] 如果你调整了任何色值，重新跑一遍对比度校验并在交付说明里贴出结果

### 6. 交付时回报给我

1. 新增主题的 id / name / desc 和完整 token 表
2. 改动的文件清单（应只有 `app/common/themes.js`，图片皮肤层按需）
3. 对比度校验结果
4. 验证脚本运行结果
5. 你的设计说明（100 字内）

---

## 给使用者的补充说明（这段不用复制）

- **为什么做成文档**：提示词较长，单独成文方便你整段转发；开发 Agent 看这一份就能开工，不必翻聊天记录。
- **色板来源**：从你给的两张参考图提取 12 色 token，再按 `THEME-SPEC.md` 的 18 字段映射并校验对比度，所以是可直接落地的值，不是空泛的形容词。
- **两个层次别混淆**：① CSS 色板主题 = 新增主题的主任务（必做）；② 图片皮肤层 = 把已出的 PNG 铺到 App 上（可选增强）。如果你想让 App 真正呈现"水彩手绘"质感而不只是颜色接近，需要走第 ② 步，且最好再补出透明的封面/弹窗纸面图。
- **现有主题现状**：`themes.js` 目前只有 `wood`（原木）和 `candy`（糖纸）两套，新增 `watercolor` 是第三套。
