# 2.4 开发记录：外观（主题色 / 壁纸 / 本子样式 / 贴纸图标）

> 需求：默认主题固定为「原木」，删掉其它主题；新增壁纸、本子样式、贴纸图标与全局贴纸；原「更换主题」改为「主题色」，只换导航栏与弹窗颜色。

## 1. 结构

| 文件 | 作用 |
|---|---|
| `common/appearance.js` | 8 套主题色、7 个壁纸选项、3 套本子样式（每套 9 类插画）、storage 读写、`staticFileUrl`、`coverArtOf` |
| `common/themes.js` | 只保留「原木」一套 token；`themeStyleOf` 输出 CSS 变量；`styleClassOf` 固定 classic |
| `common/ui-mixin.js` | 页面混入：`colorId/wallpaperId/coverStyleId`、`themeStyle`（合并主题色 + `--dialog-bg/--nav-bg`）、`wallpaperStyle`、`setColorTheme/setWallpaperTheme/setCoverStyleTheme` |
| `components/Sticker/Sticker.vue` | 贴纸图标组件，内部是 `<image mode="aspectFit">` 加载 `static/stickers/*.svg` |
| `components/IconBtn` | 手绘放大镜 / 三个点 / 返回 + 角标小贴纸 |
| `components/NotebookCover` | `coverStyleId` 传入后，用 `<image>` 显示 `static/covers/<a|b|c>/<type>.svg`，隐藏代码画的标签与类型字，只保留封面字小徽章 |
| `pages/settings` | 两个卡片：主题色（7 色）、壁纸（无 + 6 张） |`n| `pages/home` | 长按本子 →「换封面样式」：3 套贴纸预览，仅改这个本子的 `coverStyle` |

## 2. 行为

- **主题色**：6 套取自壁纸的配色（柔米白/雾米色/白点粉/白点绿/白点黄/白点灰），改 `--primary/--accent/--dialog-bg/--nav-bg/--nav-ink`，并调 `uni.setNavigationBarColor`；导航栏用浅色底 + 深墨字，弹窗/操作菜单/时间选择/日期选择底色统一走 `var(--dialog-bg)`。
- **壁纸**：`paper-lines` 绑 `:style="wallpaperStyle"`，用 `static/wallpapers/w1..w6.png` 铺满，`opacity: 0.62` 让底图与全局 UI 融合；「无」时不设样式，回到纸张横线。
- **本子样式**：`NotebookCover` 的 `artSrc` 取 `coverArtOf(nb.coverStyle, nb.type)`（缺省 a）；`coverStyle` 存进本子对象，`normalizeState` 里显式保留；贴纸封面**不画外框、不画内页叠边、不画装帧**（`.has-art` 下 border/背景/阴影全关，`nbc-pages` 也不渲染），插画直接浮在壁纸上，只保留左下角封面字小标签。
- **贴纸图标**：`IconBtn` 用 CSS 画语义图标（放大镜/三点/返回），角上叠一颗 `star`/`heart` 贴纸；书架空状态用 `note` 贴纸、右下 ＋ 用 `add` 星星贴纸、设置「关于」用 `bunny`、书架标题旁用 `cat`。

## 3. 素材

- 壁纸：`app/static/wallpapers/w1..w6.png`（取自「模糊波点壁纸底图_合集」）。
- 本子：`app/static/covers/{a,b,c}/{diary,shopping,drink,review,review_film,review_book,review_music,pet,travel,recipe,custom,todo}.svg`（3 套 × 12 类，感想按电影/书/歌细分）。
- 贴纸：`app/static/stickers/*.svg`（图标主体仍用 CSS 画，角上点缀 `wand/clip` 小物件；全局用 `cat/bunny/panda/bear/heart/star/cloud/note` 等）。
- 所有素材均为本地文件，不联网、不加依赖。

## 4. 踩坑

1. **SVG 不能当 CSS 背景**：`background-image: url(...svg)` 在 App 端不渲染；`<image src="...svg">` 正常。贴纸、封面预览都改成 `<image>`。
2. **PNG 可以当 CSS 背景**：壁纸 `paper-lines` 用 `background-image` 正常，所以壁纸走 CSS、贴纸走 `<image>`。
3. **静态资源真机同步**：HBuilderX 热更新不会自动同步新增的 `static/` 子目录，真机调试要 `adb push` 到 `www/static/`（打包不受影响）。
4. **`/static/...` 根路径可用**：`plus.io.convertLocalFileSystemURL` 反而在 webview 里加载失败，统一用 `/static/...`。
5. **封面图与代码装饰冲突**：`artSrc` 存在时用 `.has-art` 隐藏标签/类型字/装帧，否则会盖在插画上。
6. **SVG 自带留白**：部分图标（如魔法棒）在 240 画布里主体很小，直接当图标会显小；所以图标用 CSS 画主体 + 小贴纸点缀。

## 5. 验证

```
powershell -ExecutionPolicy Bypass -File .\tools\verify-vue.ps1
node tools/test/run.mjs      # 150 条（含外观素材存在性/映射/主题色字段）
```

真机（荣耀 CDY-AN90）：壁纸切换、主题色切粉色后导航/弹窗/按钮变色、本子样式 A/B 切换后书架封面整套替换、贴纸图标与空状态显示正常。

## 6. 版本

`versionName 2.4.0` / `versionCode 206`。
