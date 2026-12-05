# 吉卜力 · ghibli

> 参考链接：[小红书《吉卜力风格_AI使用指南.doc》](https://www.xiaohongshu.com/s/doc?doc_id=7707984834887856573&note_id=6af843610000000009022390&source=document_preview_page)
> 网页端只露出标题与作者，正文需在小红书 App 内展开；本主题不复制任何角色或画面，只取吉卜力动画的公共视觉语言：草原、树影、天空、木屋、暖光与手绘水彩纸。

- **id**：`ghibli`
- **name**：吉卜力
- **desc**：暖阳草原 + 森林墨
- **设计风格**：`classic`（手绘），封面保留原装帧，封面纸色与手绘圆角一起跟随主题。
- **关键词**：草原绿、森林墨、奶油纸、天空蓝、麦穗金、陶土红。
- **边界**：只做色彩与纸感，不换封面画风、字体、实物卡片版式、导出图；不使用纯黑纯白、Material 蓝紫或荧光色。

## 1. Token 与用法

| Token | 色值 | 用途 |
|---|---|---|
| `bg` | `#F1F0DE` | 页面底色，带一点草叶绿的暖象牙 |
| `bgSoft` | `#E7E5D1` | 输入框、分区底，像被树荫压暗一档的纸 |
| `card` | `#FFFDF0` | 卡片/纸张，被阳光晒暖的奶油纸 |
| `cardSoft` | `#FFFEF8` | 更浅纸面，小票/备注 |
| `ink` | `#3B4637` | 正文，森林墨 |
| `inkStrong` | `#2C372B` | 标题，深林墨 |
| `inkSoft` | `#6D7A5F` | 次要说明，苔藓灰绿 |
| `muted` | `#B3B69A` | 极浅文字/占位，干草色 |
| `line` | `#C7C3A6` | 卡片描边，麦秆色 |
| `lineSoft` | `#E4E0C8` | 分隔线/虚线 |
| `primary` | `#4E6B45` | 主强调，森林绿 |
| `primaryInk` | `#FFFDF2` | 主色上的文字，暖奶油白 |
| `accent` | `#D9A441` | 点缀，麦穗金/阳光 |
| `green` | `#93AC72` | 辅助绿，草坡 |
| `danger` | `#B0523D` | 危险/删除，陶土红 |
| `tape` | `rgba(127,166,180,0.35)` | 胶带，雾天空蓝，透明度 35% |
| `paperLine` | `rgba(78,107,69,0.10)` | 纸张横线，草绿墨 |
| `mask` | `rgba(34,44,36,0.38)` | 弹窗遮罩，森林暗影 |

**导航栏**：`navBg #3E5942` / `navText #FFFDF2`。深林底 + 暖奶油标题，像木屋窗框外压着一层树影。

### 状态覆盖

| 状态 | 组合 |
|---|---|
| 默认（纸面） | `card` 底 + `ink` 正文 + `line` 描边 |
| 选中（页签/按钮） | `primary` 底 + `primaryInk` 字 |
| 禁用/不可点 | `bgSoft` 底 + `muted` 字 + `lineSoft` 边 |
| 危险（删除） | `danger` 底或字 + `primaryInk` 字；与麦穗金、草坡绿拉开明度 |
| 成功/自然 | `green` 做圈选、开关、统计；不单独承载文字语义 |

## 2. JSON

完整文件见 [`ghibli.json`](./ghibli.json)。

```json
{
  "id": "ghibli",
  "name": "吉卜力",
  "desc": "暖阳草原 + 森林墨",
  "navBar": { "background": "#3E5942", "frontColor": "#FFFDF2" },
  "style": { "id": "classic", "coverDeco": "keep", "coverShape": "hand", "coverTexture": "dots", "cardShape": "hand", "tape": true, "shadow": "soft" },
  "colors": {
    "bg": "#F1F0DE",
    "bgSoft": "#E7E5D1",
    "card": "#FFFDF0",
    "cardSoft": "#FFFEF8",
    "ink": "#3B4637",
    "inkStrong": "#2C372B",
    "inkSoft": "#6D7A5F",
    "muted": "#B3B69A",
    "line": "#C7C3A6",
    "lineSoft": "#E4E0C8",
    "primary": "#4E6B45",
    "primaryInk": "#FFFDF2",
    "accent": "#D9A441",
    "green": "#93AC72",
    "danger": "#B0523D",
    "tape": "rgba(127,166,180,0.35)",
    "paperLine": "rgba(78,107,69,0.10)",
    "mask": "rgba(34,44,36,0.38)"
  },
  "covers": {
    "diary": { "bg": "#DDE8C6", "ink": "#4A653E" },
    "shopping": { "bg": "#E8C3A8", "ink": "#6F3F28" },
    "drink": { "bg": "#D6E7EC", "ink": "#47616B" },
    "review": { "bg": "#F2E7CE", "ink": "#725638" },
    "pet": { "bg": "#F6E1B8", "ink": "#805026" },
    "travel": { "bg": "#CBDBBF", "ink": "#455E41" },
    "recipe": { "bg": "#F2D78A", "ink": "#725019" },
    "custom": { "bg": "#E3E3D5", "ink": "#545845" },
    "todo": { "bg": "#EBC9C2", "ink": "#823D35" }
  }
}
```

## 3. 三张效果说明

### ① 书架

```
页面底  #F1F0DE  + 横线 rgba(78,107,69,0.10)
顶部    搜索/更多图标 inkSoft；「12 个本子」muted
三本封面（3 列竖长）
  日记  #DDE8C6 纸 / #4A653E 字 / 奶油内页边 #FFFEF8
  旅行  #CBDBBF 纸 / #455E41 字 / 奶油内页边 #FFFEF8
  食谱  #F2D78A 纸 / #725019 字 / 奶油内页边 #FFFEF8
  本子名  inkStrong；条数 inkSoft
  胶带   雾天空蓝 35%；小挂饰/星星用 accent 金
右下 ＋  primary #4E6B45，字 primaryInk #FFFDF2
```

- 页面像一张有草叶纹理的暖象牙纸，奶油色封面是桌上摊开的速写本；三本封面分别对应草地、森林、麦田。
- 封面装帧和手绘感不动，只换纸色与封面字色；书架底部的「＋」像一枚压在纸上的深绿蜡封。

### ② 本子内页

```
导航栏  #3E5942 底 + #FFFDF2 字
页面    #F1F0DE + 草绿横线
页签    选中：primary #4E6B45 底 + primaryInk 字
        未选：透明底 + inkSoft 字 + lineSoft 边
卡片    card #FFFDF0 底 + line #C7C3A6 3rpx 描边
        标题 inkStrong / 正文 ink / 日期或标签 accent 金
        胶带 tape 雾天空蓝 35%
        统计柱 accent 金 / green 草坡绿
输入框  bgSoft #E7E5D1 底 + lineSoft 边；占位 muted
右下 ＋  primary 底 + primaryInk 字
危险项  danger #B0523D 陶土红，不与金色、草绿混用
```

- 内页是「奶油纸放在草坡上」的层级：`card` 比 `bg` 更亮、更暖，像阳光落在纸面。
- 主色是森林绿；金色只做标签、日期、星星和统计，蓝色只做胶带与天空感，陶土红只做删除，三种点缀各有职责。
- 文本四级：标题 `inkStrong`、正文 `ink`、说明 `inkSoft`、占位 `muted`。

### ③ 弹窗

```
遮罩    mask rgba(34,44,36,0.38)，森林暗影
确认框  奶油纸面 + line 3rpx 边 + 手绘不规则圆角
        标题 inkStrong / 内容 inkSoft
        主按钮 primary 底 + primaryInk 字
        取消按钮 透明底 + primary 字 + line 边
        危险确认 danger 底 + primaryInk 字
底部菜单 纸面 + lineSoft 虚线分隔；危险项 danger 字
Toast   深林墨底 + 奶油字，圆角 24/10；不出现纯黑纯白
```

- 弹窗保留现有手绘圆角、3rpx 描边与错位圆角；主题只换纸色、墨色、遮罩和按钮色。
- `danger #B0523D` 明度低于 `accent` 金与 `green` 草绿，删除动作在暖色纸面上仍然清楚。

## 4. 封面配色（9 类）

| 类型 | 封面纸 | 封面字 | 对比度 |
|---|---|---|---|
| 日记 `diary` | `#DDE8C6` | `#4A653E` | 5.10 |
| 购物 `shopping` | `#E8C3A8` | `#6F3F28` | 5.30 |
| 奶茶 `drink` | `#D6E7EC` | `#47616B` | 5.17 |
| 观后感 `review` | `#F2E7CE` | `#725638` | 5.51 |
| 宠物 `pet` | `#F6E1B8` | `#805026` | 5.30 |
| 旅行 `travel` | `#CBDBBF` | `#455E41` | 4.92 |
| 食谱 `recipe` | `#F2D78A` | `#725019` | 5.17 |
| 自定义 `custom` | `#E3E3D5` | `#545845` | 5.67 |
| 待办 `todo` | `#EBC9C2` | `#823D35` | 5.12 |

9 类全部 ≥ 4.9:1；封面字按 1–2 个汉字设计，草地、森林、天空、麦田、陶土各有位置。

## 5. 验收清单（对应 `docs/THEME-SPEC.md` 第 6 节）

- [x] 16+2 个 token 全部给全，没有空值；另含 `tape` / `paperLine` / `mask`。
- [x] 对比度全部达标（WebAIM 公式实测）：
  - `ink` / `card` = **9.71:1**（≥ 4.5）
  - `inkSoft` / `card` = **4.47:1**（≥ 3.5）
  - `primary` / `bg` = **5.20:1**（≥ 3）
  - `primaryInk` / `primary` = **5.86:1**（≥ 4.5）
  - `navText` / `navBg` = **7.59:1**
  - `primaryInk` / `danger` = **5.00:1**
- [x] 浅色约束：`bg` L\* = **94.44**（> 92）；无纯 `#000` / `#FFF`。
- [x] 纸片层级：`card` L\* = **99.14**，高于 `bg` 的 **94.44**；亮度比约 **1.126**。
- [x] `tape` 透明度 **0.35**，在 0.3–0.45 范围内。
- [x] 危险/点缀/辅助绿可区分：`danger` 为陶土红且明度低于麦穗金和草坡绿；删除只用 `danger`。
- [x] 与手绘风不冲突：不改字体、3rpx 描边、不规则圆角、封面版式、导出图；只换纸/墨/点缀/导航。
- [x] 7 个页面共享同一组 token（页面根节点均绑定 `themeStyle`；`AppUI`/`ToggleSwitch`/`TimePicker`/`MonthCalendar` 等读取 CSS 变量）。
- [ ] 真机/模拟器逐页拍照复核：需在 HBuilderX 运行后确认（当前交付为 token + 设计验收，不替代真机视觉确认）。
