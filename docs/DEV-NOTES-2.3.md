# 2.3 开发记录（2026-12-05）

> 主题功能：把「纸、墨、点缀」抽成 token，用户可在【设置 → 主题】切换；主题设计规范见 `docs/THEME-SPEC.md`。
> 本文件说明实现方式、新增主题的方法、以及踩过的坑。

## 1. 实现结构

| 文件 | 作用 |
|---|---|
| `app/common/themes.js` | 主题注册表（6 套内置：原木/樱花/薄荷/奶油/紫藤/吉卜力）、读写偏好、`applyTheme`、`themeStyleOf` |
| `app/common/ui-mixin.js` | 每个页面混入：`themeId` / `theme` / `themeStyle` / `syncTheme()` / `switchTheme()` |
| 各页面根节点 | `<view class="page-root" :style="themeStyle">`，把 token 写成 CSS 变量 |
| 各页面样式 | 颜色统一写成 `var(--bg, #FDF9F0)` 这类形式，fallback 是原木色 |
| `app/pages/settings` | 「主题」卡片：6 个色板预览，点一下即时切换并保存 |

## 2. 主题怎么生效

1. `themeStyleOf(theme)` 返回 `{ '--bg': '#…', '--primary': '#…', … }`，绑在页面根节点上；
2. 所有页面/组件样式里用 `var(--x, 默认值)` 读取，CSS 变量沿 DOM 继承，弹层/固定定位元素也在页面根节点内，所以一起生效；
3. `applyTheme(id)` 另外处理系统层：`uni.setNavigationBarColor`（文字色只接受 `#ffffff`/`#000000`，按导航底亮度算）与 `uni.setBackgroundColor`；
4. 页面 `onShow` 调 `syncTheme()`，从设置页换主题回来立即更新；`App.vue` 启动时先 `applyTheme(getThemeId())`；
5. 偏好存 `uni.setStorageSync('app_theme')`，不进日记数据文件，导出/导入备份不受影响。

## 2.5 本子/弹窗的设计风格（style）

主题除颜色外还带 `style`：`coverDeco`（装帧）、`coverShape`（封面形状）、`coverTexture`（纹理）、`cardShape`（卡片/弹窗形态）、`tape`（胶带）、`shadow`（阴影）。

- 页面根节点同时绑 `:class="styleClass"`（`style-classic|sticker|minimal|vintage`）与 `:style="themeStyle"`；
- 封面由 `NotebookCover` 的 `theme` prop 读取 style：装帧/纹理/形状/标签形状都跟着变；
- 卡片与弹窗不走组件传参，统一在 `App.vue` 用 `.style-* .paper-card / .card-* / .ui-dialog / .ui-btn / .ui-sheet / .tp-card / .dt-card / .dialog` 覆盖圆角、描边、阴影，极简风另外隐藏 `.tape/.doodle/.nbc-charm`；
- 主题可选 `covers: { diary: {bg, ink}, … }` 覆盖某类本子的封面纸色（紫藤/吉卜力用到了），未提供时沿用 `covers.js` 默认；
- 内置四套形态的 CSS 已实现（classic/sticker/minimal/vintage），当前主题「原木」使用 classic；其余主题已移除，等待按规范重新设计后接入。
## 3. 新增一套主题

1. 按 `docs/THEME-SPEC.md` 填 16+2 个颜色；
2. 往 `app/common/themes.js` 的 `THEMES` 里加一条（`id/name/desc/navBar/colors`）；
3. 设置页会自动出现新色板（`v-for="t in themes"`），无需改页面；
4. 跑 `node tools/test/run.mjs`：会自动校验 token 齐全与对比度（正文 ≥4.5、主色文字 ≥4.5、主色对底色 ≥3）。

## 4. 哪些东西不随主题变

- 本子封面画风（`covers.js` 每类一套纸色）与封面上的装饰；
- 实物卡片的版式（小票锯齿、票根、贴纸打孔边…）；它们的局部颜色会跟随 token，但结构不变；
- 导出图片（canvas 用固定调色板，暂不跟随主题）；
- 字体（站酷快乐体）与描边/圆角规范。

## 5. 踩坑

1. **`<app-ui>` 必须在页面里显式注册成 `'app-ui': AppUI`**：Vue 的 `resolveAsset` 会把 `app-ui` 驼峰成 `appUi`/`AppUi`，而注册键是 `AppUI`（连续大写），匹配不上 → 标签被当成普通元素、`$refs.ui` 永远是 undefined、所有弹窗静默退回原生。`TimePicker`/`IconBtn` 这类没有连续大写的组件不受影响。
2. **mixin 里的 `components` 在 uni-app 编译器里看不到**：页面模板编译时只认页面自己的 `components`，所以不能靠 mixin 注册 `<app-ui>`。
3. **导航栏文字色有校验**：`setNavigationBarColor.frontColor` 只接受 `#ffffff` / `#000000`，传主题里的米白会直接失败（导航栏不换色）。
4. **CSS 变量要走页面根节点**：`page` 元素的背景改不了，靠 `.page-root` 铺满 + `setBackgroundColor` 兜住窗口底色。
5. **对比度**：初版主色（#9A6B45 / #B9737C / #5F8F72 / #B07A45）上放米白文字只有 3.5–4.4，达不到 4.5；已统一压深到 #8F5F3B / #9E5A66 / #4C7A60 / #96622F，单测会卡这条。

## 6. 验证

```
powershell -ExecutionPolicy Bypass -File .\tools\verify-vue.ps1
node tools/test/run.mjs          # 139 条（含主题 token/对比度）
```

真机（荣耀 CDY-AN90）已验（当时 4 套）：设置页色板、切换即时生效、导航栏跟随、重启后保持、长按菜单（AppUI 弹层）在主题下正确显示标题与危险色、清空到原木恢复。

## 7. 版本

- `versionName = 2.3.0`，`versionCode = 205`（appid 与证书不变，可覆盖安装）。
