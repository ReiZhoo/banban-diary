# 主题组件变体规范（主题商店式换肤）

> 目标：主题不再只是换颜色，而是像手机主题商店一样，**本子、书架、弹窗等组件的视觉结构和局部排版也随主题切换**。
> 约束：功能、交互路径、文案、数据不变；只换视觉结构与局部排版。

## 1. 机制

主题分两层：

1. **颜色层**：`app/common/themes.js` 的 18 个 token + navBar，继续通过 CSS 变量下发。
2. **结构层**：`app/common/theme-ui.js` 的主题变体表，指定每个部件的组件变体名：

```js
UI_VARIANTS = {
  wood:       { shelf: 'classic', cover: 'classic', dialog: 'classic' },
  candy:      { shelf: 'sticker', cover: 'sticker', dialog: 'sticker' },
  watercolor: { shelf: 'soft',    cover: 'watercolor', dialog: 'soft' },
  sketchbook: { shelf: 'journal', cover: 'journal', dialog: 'journal' }
}
```

- `shelf`：书架局部排版与列数（`shelfCols()`）
- `cover`：本子封面的 DOM 结构与装饰
- `dialog`：确认框 / 底部菜单 / Toast 的结构

新增主题时：在 `themes.js` 注册颜色，再在 `UI_VARIANTS` 里登记部件变体；已有变体可直接复用。

## 2. 各部件现状

| 部件 | 文件 | 变体实现 |
|---|---|---|
| 本子封面 | `app/components/NotebookCover/NotebookCover.vue` | `cover-classic` / `cover-sticker` / `cover-journal`；水彩复用 classic 结构但走自己的颜色与 `.style-*` 形态 |
| 书架 | `app/pages/home/home.vue` | `shelf-classic`（3 列）/ `shelf-sticker`（3 列紧凑）/ `shelf-soft`（2 列）/ `shelf-journal`（2 列 + 标题条 + 序号 + 便签） |
| 弹窗 | `app/components/AppUI/AppUI.vue` | `dlg-classic` / `dlg-sticker`（猫头贴纸）/ `dlg-journal`（胶带 + 竖排按钮）；菜单 `sheet-journal` 带标题条与序号 |

排序 FLIP 使用 `cols()` 而不是写死 3 列，所以 2 列书架拖动排序仍然正确。

## 3. 主题切换如何生效

- 页面由 `uiMixin` 提供 `themeId`，切主题时 `switchTheme()` / `syncTheme()` 会调用 `$refs.ui.refreshTheme()`。
- `AppUI` 用 `themeId` 计算 `variant`，弹窗结构实时跟随主题。
- `NotebookCover` 从 `theme` prop 取主题 id，封面结构随主题变化。
- `home.vue` 用 `themeId` 计算 `shelfVariant` 与 `cols`。

## 4. 扩展新变体

1. 在 `theme-ui.js` 的 `UI_VARIANTS` 里登记新主题的 `shelf / cover / dialog` 变体名。
2. 在对应组件里加一个 `<block v-if="variant === 'xxx'">` 分支，写自己的结构与样式；保留原有分支不动。
3. 若新书架变体不是 3 列，在 `shelfCols()` 里登记列数。
4. 跑 `tools/verify-vue.ps1` 与 `node tools/test/run.mjs`。

## 5. 注意事项

- 不要把整屏效果图铺成页面底图（会与真实控件重影）；结构差异用组件模板实现。
- 图片皮肤层（`ui-assets.js`）只适合透明纸面 / 纹理 / 封面美术，且必须登记后才会渲染。
- 变体只改视觉，不改 `openNotebook` / `openMenu` / 排序 / 保存等逻辑。
