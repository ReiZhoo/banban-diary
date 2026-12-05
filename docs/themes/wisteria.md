# 紫藤 · wisteria

> 从参考图提取：薰衣草底 `#DDD7F1`、奶油纸 `#F7EFDD`、梅子墨 `#5B3B53`、樱花粉 `#E2C5D3`、叶绿 `#B0BFA8`。
> 做成浅色主题时整体提亮，保留「紫纸 + 奶油纸片 + 梅子墨 + 粉/绿点缀」的关系，不照搬参考图的高饱和紫。

- **id**：`wisteria`
- **name**：紫藤
- **desc**：薄雾紫纸 + 梅子墨
- **风格关键词**：薰衣草、奶油纸、梅子、樱花粉、叶绿；低饱和、手绘纸片感。
- **禁止项自检**：无纯黑纯白；无 Material 默认蓝紫；无荧光色；不使用高饱和红。

## 1. Token 与用法

| Token | 色值 | 色块 | 用途 |
|---|---|---|---|
| `bg` | `#F5F0FA` | <span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:#F5F0FA;border:1px solid #D7C3D4;vertical-align:-3px"></span> | 页面底色，薄雾薰衣草 |
| `bgSoft` | `#ECE4F4` | <span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:#ECE4F4;border:1px solid #D7C3D4;vertical-align:-3px"></span> | 输入框、分区底 |
| `card` | `#FFFAEC` | <span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:#FFFAEC;border:1px solid #D7C3D4;vertical-align:-3px"></span> | 卡片/纸张，奶油纸 |
| `cardSoft` | `#FFFDF6` | <span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:#FFFDF6;border:1px solid #D7C3D4;vertical-align:-3px"></span> | 更浅纸面，小票/备注 |
| `ink` | `#5B3B53` | <span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:#5B3B53;border:1px solid #D7C3D4;vertical-align:-3px"></span> | 正文，梅子墨 |
| `inkStrong` | `#432B40` | <span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:#432B40;border:1px solid #D7C3D4;vertical-align:-3px"></span> | 标题，深梅子 |
| `inkSoft` | `#8A687B` | <span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:#8A687B;border:1px solid #D7C3D4;vertical-align:-3px"></span> | 次要说明 |
| `muted` | `#C6B3C3` | <span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:#C6B3C3;border:1px solid #D7C3D4;vertical-align:-3px"></span> | 极浅文字/占位 |
| `line` | `#D7C3D4` | <span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:#D7C3D4;border:1px solid #D7C3D4;vertical-align:-3px"></span> | 卡片描边 |
| `lineSoft` | `#EFE3EC` | <span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:#EFE3EC;border:1px solid #D7C3D4;vertical-align:-3px"></span> | 分隔线/虚线 |
| `primary` | `#7A4E69` | <span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:#7A4E69;border:1px solid #D7C3D4;vertical-align:-3px"></span> | 主强调，梅子紫 |
| `primaryInk` | `#FFF9F0` | <span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:#FFF9F0;border:1px solid #D7C3D4;vertical-align:-3px"></span> | 主色上的文字，奶油白 |
| `accent` | `#E7A2B7` | <span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:#E7A2B7;border:1px solid #D7C3D4;vertical-align:-3px"></span> | 点缀，樱花粉 |
| `green` | `#A3B790` | <span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:#A3B790;border:1px solid #D7C3D4;vertical-align:-3px"></span> | 辅助绿，叶绿 |
| `danger` | `#B64F44` | <span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:#B64F44;border:1px solid #D7C3D4;vertical-align:-3px"></span> | 危险/删除，砖红 |
| `tape` | `rgba(231,162,183,0.35)` | <span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:rgba(231,162,183,0.35);border:1px solid #D7C3D4;vertical-align:-3px"></span> | 胶带（35%） |
| `paperLine` | `rgba(122,78,105,0.10)` | <span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:rgba(122,78,105,0.10);border:1px solid #D7C3D4;vertical-align:-3px"></span> | 纸张横线 |
| `mask` | `rgba(52,36,49,0.38)` | <span style="display:inline-block;width:16px;height:16px;border-radius:4px;background:rgba(52,36,49,0.38);border:1px solid #D7C3D4;vertical-align:-3px"></span> | 弹窗遮罩 |

**导航栏**：`navBg #6C4960` / `navText #FFF9F0`。深梅子底配奶油色标题，状态栏用浅色。

### 状态覆盖

| 状态 | 组合 |
|---|---|
| 默认（纸面） | `card` 底 + `ink` 正文 + `line` 描边 |
| 选中（页签/按钮） | `primary` 底 + `primaryInk` 字 |
| 禁用/不可点 | `bgSoft` 底 + `muted` 字 + `lineSoft` 边，不加饱和度 |
| 危险（删除） | `danger` 底或字 + `primaryInk` 字；与 `accent` 粉、`green` 绿拉开明度 |
| 成功/自然 | `green` 作为圈选、开关、统计色；不单独承载文字语义 |

## 2. JSON

完整文件见 [`wisteria.json`](./wisteria.json)。

```json
{
  "id": "wisteria",
  "name": "紫藤",
  "desc": "薄雾紫纸 + 梅子墨",
  "navBar": { "background": "#6C4960", "frontColor": "#FFF9F0" },
  "style": { "id": "sticker", "coverDeco": "tabs", "coverShape": "soft", "coverTexture": "plain", "cardShape": "soft", "tape": true, "shadow": "soft" },
  "colors": {
    "bg": "#F5F0FA",
    "bgSoft": "#ECE4F4",
    "card": "#FFFAEC",
    "cardSoft": "#FFFDF6",
    "ink": "#5B3B53",
    "inkStrong": "#432B40",
    "inkSoft": "#8A687B",
    "muted": "#C6B3C3",
    "line": "#D7C3D4",
    "lineSoft": "#EFE3EC",
    "primary": "#7A4E69",
    "primaryInk": "#FFF9F0",
    "accent": "#E7A2B7",
    "green": "#A3B790",
    "danger": "#B64F44",
    "tape": "rgba(231,162,183,0.35)",
    "paperLine": "rgba(122,78,105,0.10)",
    "mask": "rgba(52,36,49,0.38)"
  },
  "covers": {
    "diary": { "bg": "#E4DDF3", "ink": "#58446F" },
    "shopping": { "bg": "#E8C9D3", "ink": "#7A4658" },
    "drink": { "bg": "#DDEBD8", "ink": "#4F6A56" },
    "review": { "bg": "#F3E7D4", "ink": "#7D5A45" },
    "pet": { "bg": "#F8DDCB", "ink": "#8E4F39" },
    "travel": { "bg": "#DDE8D0", "ink": "#516A45" },
    "recipe": { "bg": "#F7E8B8", "ink": "#8C5B22" },
    "custom": { "bg": "#E9E1EE", "ink": "#5D4660" },
    "todo": { "bg": "#F6DAD5", "ink": "#9C493F" }
  }
}
```

## 3. 三张效果说明

### ① 书架

```
页面底  #F5F0FA  + 横线 rgba(122,78,105,0.10)
顶部    搜索/更多图标 inkSoft；「12 个本子」muted；右侧留白
三本封面（3 列竖长）
  日记  #E4DDF3 纸 / #58446F 字 / 奶油内页边 #FFFDF6
  旅行  #DDE8D0 纸 / #516A45 字 / 奶油内页边 #FFFDF6
  食谱  #F7E8B8 纸 / #8C5B22 字 / 奶油内页边 #FFFDF6
  本子名  inkStrong；「12 条」inkSoft；胶带 pink 0.35 或 green 0.30
右下 ＋  primary #7A4E69，字 primaryInk #FFF9F0，手绘不规则圆
```

- 页面是薄雾紫，奶油色纸片像贴在桌面上的纸；三本封面用低饱和粉彩，互相能分开但不抢墨色。
- 封面画风、装帧、纸张纹理完全不动，只换封面纸色与字色；封面上的小挂饰、贴纸仍用 `accent`/`green` 的低饱和版本。
- 空书架时 `▤` 与提示文字用 `muted`，不额外加高对比色块。

### ② 本子内页

```
导航栏  #6C4960 底 + #FFF9F0 字
页面    #F5F0FA + 横线
页签    选中：primary 底 + primaryInk 字
        未选：透明底 + inkSoft 字 + lineSoft 边
卡片    card #FFFAEC 底 + line #D7C3D4 3rpx 描边 + 不规则圆角
        标题 inkStrong / 正文 ink / 日期或标签 primary
        胶带 accent 35%；统计柱 accent 与 green
输入框  bgSoft #ECE4F4 底 + lineSoft 边；占位 muted
右下 ＋  primary 底 + primaryInk 字
危险项  danger 字/图标，不与 accent 粉混用
```

- 内页是「奶油纸放在薰衣草桌面」的层级：卡片比页面亮、比页面暖，符合 `card` 比 `bg` 略亮/略暖。
- 选中态集中在梅子紫；粉色只做胶带、标签、统计，绿色只做成功/自然/开关，危险只做删除，三种点缀不互相抢。
- 文本层级：标题 `inkStrong`、正文 `ink`、说明 `inkSoft`、占位 `muted`，保持四级深浅。

### ③ 弹窗

```
遮罩    mask rgba(52,36,49,0.38)，带梅子调，不用纯黑
确认框  浅纸面 + line 3rpx 边 + 手绘不规则圆角
        标题 inkStrong / 内容 inkSoft
        主按钮 primary 底 + primaryInk 字
        取消按钮 透明底 + primary 字 + line 边
        危险确认 danger 底 + primaryInk 字
底部菜单 bg 或 card 纸面，lineSoft 虚线分隔；危险项 danger 字
Toast   深墨底 + 奶油字，圆角 24/10；不出现纯黑纯白
```

- 弹窗的圆角、3rpx 描边、错位圆角继续沿用现有手绘规范；主题只换纸色、墨色、遮罩与按钮色。
- 危险按钮的砖红 `#B64F44` 明度明显低于 `accent` 粉 `#E7A2B7` 和 `green` `#A3B790`，删除动作一眼可辨。

## 4. 封面配色（9 类）

| 类型 | 封面纸 `bg` | 封面字 `ink` | 对比度 |
|---|---|---|---|
| 日记 `diary` | `#E4DDF3` | `#58446F` | 6.45 |
| 购物 `shopping` | `#E8C9D3` | `#7A4658` | 4.83 |
| 奶茶 `drink` | `#DDEBD8` | `#4F6A56` | 4.80 |
| 观后感 `review` | `#F3E7D4` | `#7D5A45` | 5.03 |
| 宠物 `pet` | `#F8DDCB` | `#8E4F39` | 4.87 |
| 旅行 `travel` | `#DDE8D0` | `#516A45` | 4.73 |
| 食谱 `recipe` | `#F7E8B8` | `#8C5B22` | 4.73 |
| 自定义 `custom` | `#E9E1EE` | `#5D4660` | 6.56 |
| 待办 `todo` | `#F6DAD5` | `#9C493F` | 4.63 |

9 类均 ≥ 4.5:1；封面字按 1–2 个汉字设计，色相与主题同族但不互相撞色。

## 5. 验收清单（对应 `docs/THEME-SPEC.md` 第 6 节）

- [x] 16+2 个 token 全部给全，没有空值；另含 `tape` / `paperLine` / `mask`。
- [x] 对比度全部达标（WebAIM 公式实测）：
  - `ink` / `card` = **9.17:1**（≥ 4.5）
  - `inkSoft` / `card` = **4.63:1**（≥ 3.5）
  - `primary` / `bg` = **6.00:1**（≥ 3）
  - `primaryInk` / `primary` = **6.43:1**（≥ 4.5）
  - `navText` / `navBg` = **7.27:1**
  - `primaryInk` / `danger` = **4.79:1**
- [x] 浅色约束：`bg` L\* = **95.43**（> 92）；无纯 `#000` / `#FFF`。
- [x] 纸片层级：`card` L\* = **98.31**，高于 `bg` 的 **95.43**；`card` 为奶油暖纸，`bg` 为薰衣草冷纸，亮度比约 **1.075**。
- [x] `tape` 透明度 **0.35**，在 0.3–0.45 范围内。
- [x] 危险/点缀/辅助绿可区分：`danger` 亮度低于 `accent` 与 `green`，且色相为砖红；删除确认只用 `danger`。
- [x] 与手绘风不冲突：不改字体、3rpx 描边、不规则圆角、封面版式、导出图；只换纸/墨/点缀/导航。
- [x] 7 个页面共享同一组 token（页面根节点均绑定 `themeStyle`；`AppUI`/`ToggleSwitch`/`TimePicker`/`MonthCalendar` 等读取 CSS 变量）。
- [ ] 真机/模拟器逐页拍照复核：需在 HBuilderX 运行后确认（当前交付为 token + 设计验收，不替代真机视觉确认）。
