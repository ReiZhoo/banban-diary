# 交接：按「手绘贴纸风」设计稿新增 App 主题

> 用法：把下面【交接提示词】整段复制，作为第一条消息发给开发 App 的 Agent；
> 同时把设计稿文件 `docs/ui-v1/index.html` 的路径一起给她，让她用浏览器打开看视觉目标。
> 如果她的环境读不到这个文件，就把 HTML 文件或截图一并附上。

---

## 【交接提示词 · 整段复制】

你是「斑斑的日记」App 的开发 Agent。请按我提供的一套**手绘贴纸风**视觉设计，在 App 里**新增一个主题皮肤**。这是纯离线、单人使用的手绘风日记 App（uni-app Vue 2 / Android），用户是喜欢手账、纸胶带、贴纸的年轻女生。

### 第一步：看设计稿（视觉目标）
设计稿在 `docs/ui-v1/index.html`，用浏览器打开。里面有：
- 顶部「规范面板」：风格判断、12 个色值 token、四条画风规则；
- 三张 390×844 屏幕：① 书架 ② 本子内页 ③ 弹窗组合。

请先读项目里的 `docs/THEME-SPEC.md`（主题规范）与 `docs/THEME-DESIGN-PROMPT.md`（设计基线），再动手。

### 第二步：风格一句话
温暖治愈的韩系手账贴纸风：暖纸白底 + 手绘波点与颗粒纸纹，深墨棕紫手抖描边，马卡龙粉彩蜡笔感平涂，胶带 / 猫脸 / 票券 / 星星作装饰母题，高明度、低饱和、圆润 QT。**只换皮肤，不改信息架构、交互、文案，不加新页面。**

### 第三步：新增主题（16+2 个 token + style + 封面配色）
主题 id 用 `sketchbook`（可改），name「手账」，desc「暖纸波点 + 墨棕描边 + 马卡龙贴纸」。按 THEME-SPEC.md 第 2/5 节格式写。**下面色值已按对比度校验修正，请原样采用**：

```js
{
  id: 'sketchbook', name: '手账', desc: '暖纸波点 + 墨棕描边 + 马卡龙贴纸',
  navBar: { background: '#6B5A5E', frontColor: '#FFF8F2' },
  style: { id: 'candy', coverDeco: 'keep', coverShape: 'hand', coverTexture: 'dots', cardShape: 'hand', tape: true, shadow: 'soft' },
  colors: {
    bg:        '#FBF8F2',  // 暖纸白
    bgSoft:    '#F2EBE2',  // 次级纸
    card:      '#FEFBF6',  // 卡片纸（比 bg 略亮）
    cardSoft:  '#FFFEFB',  // 更浅纸面
    ink:       '#6B5A5E',  // 正文墨棕紫（对 card 6.10:1）
    inkStrong: '#564549',  // 标题
    inkSoft:   '#8A7A7E',  // 次要字（对 card 3.84:1；设计稿原 #9A8A8E 只有 3.10:1，已调深）
    muted:     '#B9ABB0',  // 占位
    line:      '#6B5A5E',  // 描边用墨色（关键：手绘风描边深，不是浅棕）
    lineSoft:  '#D8CCC2',  // 分隔虚线
    primary:   '#A54E70',  // 主强调深玫瑰（对 bg 5.05:1，primaryInk 5.09:1；设计稿浅粉 #E39DBA 不达标，已调深）
    primaryInk:'#FFF8F2',
    accent:    '#8FB8D4',  // 雾霾蓝（与 primary 粉明显区分）
    green:     '#9CC7AC',  // 薄荷绿
    danger:    '#C4635A',  // 珊瑚红（与 accent / green 区分）
    tape:      'rgba(246,201,216,0.42)',   // 樱花粉胶带
    paperLine: 'rgba(227,217,207,0.16)',   // 波点/颗粒纸纹
    mask:      'rgba(74,60,66,0.40)'
  },
  covers: {
    diary:    { bg:'#F6C9D8', ink:'#6B5A5E' },  // 日记 粉
    shopping: { bg:'#BCD8E8', ink:'#566C7A' },  // 购物 蓝
    drink:    { bg:'#F6D0B8', ink:'#7A5742' },  // 奶茶 蜜桃
    review:   { bg:'#F8E6B0', ink:'#7A6838' },  // 感想 奶油黄
    pet:      { bg:'#C7E4D2', ink:'#4E7359' },  // 宠物 薄荷
    travel:   { bg:'#DCCCF0', ink:'#665089' },  // 旅行 薰衣草
    recipe:   { bg:'#F8E6B0', ink:'#7A6838' },  // 食谱
    custom:   { bg:'#E3D9CF', ink:'#6B5A5E' },  // 自定义
    todo:     { bg:'#F6C9D8', ink:'#7A4A5C' }   // 待办
  }
}
```

### 第四步：手绘质感如何落地（重点，别做成 CSS 极简风）
设计稿用 SVG 抖动滤镜（feTurbulence）画出"手抖"线条，但 App 主题是**纯 CSS token**，不能引入 SVG filter、图片、新字体。请用 CSS 近似还原，目标是**一眼看出手绘**，而不是规整圆角：

1. **不规则圆角**：所有纸卡片/按钮/弹窗用四角交错半径，例如
   `border-radius: 30rpx 12rpx 28rpx 14rpx / 14rpx 28rpx 12rpx 30rpx;`（项目 `.style-candy` 已有同类写法，可参考 `app/App.vue`）。
2. **错位双线勾边**：卡片用 `::after` 伪元素画第二条描边、整体微旋转 1–2deg 并偏移 2rpx，模拟手绘重描；描边颜色用 `var(--line)`（深墨棕紫），线宽 3rpx。
3. **颗粒纸纹**：页面底用 `var(--paperLine)` 做细波点/噪点（radial-gradient 平铺，点径小、间距 ~38rpx、透明度 ≤ 0.16），不要均匀大圆点。
4. **贴纸与胶带**：胶带用 `var(--tape)` 半透明 + 轻微旋转；贴纸白边可用多层 `box-shadow` 或 `border` 实现模切感。
5. **字体**：沿用项目现有字体，不引入新字体；中文真实文案。
6. **投影柔软偏棕**（≈8–14% 透明度的墨棕），不要纯黑重投影。

如果现有 `candy` 形态不够"手抖"，请在 `app/App.vue` 新增一个 `.style-sketchbook` variant（可复制 `.style-candy` 一组再加强不规则圆角与错位勾边），并在 `app/common/themes.js` 的 `STYLE_IDS` 里登记。

### 第五步：交付与验收
- 把主题加进 `app/common/themes.js` 的 `THEMES` 数组，设置页色板自动出现；在设置里切到「手账」主题。
- 做一张 `docs/themes/sketchbook-preview.html` 效果预览（三块 390×844：书架 / 本子内页 / 弹窗），风格对齐设计稿。
- 跑 `node tools/test/run.mjs` 与 `tools/verify-vue.ps1` 确认无回归。
- 对照 `docs/THEME-SPEC.md` 第 6 节验收：token 齐全、对比度达标、7 个页面协调、危险操作仍为红、手绘形态一致。

### 禁止
- 不改信息架构 / 交互 / 文案；不加新页面、新功能。
- 不引入图片素材、SVG filter、新字体、第三方图库（本主题走纯 CSS token 路线）。
- 不做深色主题、大面积纯白纯黑、蓝紫渐变、粗黑边框、强阴影。
- 不要英文界面或 Lorem Ipsum，用真实中文（「日记本」「春游」「珍珠奶茶」）。

---

## 【给用户：怎么发给开发 Agent】

1. **同一台机器 / 同一个项目目录**：直接把上面【交接提示词】整段粘贴给她，并补一句：
   > 设计稿在 `docs/ui-v1/index.html`，先用浏览器打开看视觉目标，再按提示词落地。
2. **不同环境 / Agent 看不到本地文件**：把 `docs/ui-v1/index.html` 也一起上传或粘贴给她（或附三张屏幕截图）。
3. **她只做主题、不做图片素材**：本交接走的是 `app/common/themes.js` 的纯 CSS 主题路线，与设计稿里"图片皮肤层"不冲突；若要 100% 还原手抖线条，需另走 `ui-assets.js` 图片皮肤层（把设计稿导出 PNG 铺底），那是另一条路，别混在一起做。

## 【为什么色值被改了两处】
- 设计稿主色 `#E39DBA`（浅粉）对纸底只有 **2.02:1**，做按钮/选中态看不清；改成深玫瑰 `#A54E70` 后 **5.05:1**，白字压在上面 **5.09:1**，都达标。
- 设计稿次要字 `#9A8A8E` 对卡片 **3.10:1**，略低于 3.5；调深到 `#8A7A7E` 为 **3.84:1**。
- 其余色值原样沿用设计稿。这样设计稿的"感觉"保留，但落到 App 里能看清、能通过规范验收。
