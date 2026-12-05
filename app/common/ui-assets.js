// UI 图片素材注册表（可选皮肤层）
// ------------------------------------------------------------------
// 规则：只有 files 里登记了条目，才会渲染 <image>；没有登记就继续用原来的 CSS 画法。
// 这样图片没到位时 App 完全不受影响，到位后只要在对应 files 里加一行即可生效。
//
// 目录约定（相对 app/static/ui/<theme-id>/，默认是 candy；换主题时改下面的 BASE）：
//   covers/diary.png  covers/shopping.png  covers/drink.png  covers/review.png
//   covers/pet.png    covers/travel.png    covers/recipe.png covers/custom.png  covers/todo.png
//   pages/home.png    pages/notebook.png   pages/record.png  pages/editor.png
//   pages/search.png  pages/settings.png   pages/import.png  pages/selftest.png
//   dialogs/confirm.png  dialogs/sheet.png  dialogs/toast.png
//
// 说明：
// - covers 需要透明 PNG，宽高比 0.74（建议 228×312 @2×），文字（封面字 / 条数）仍由代码绘制。
// - pages 是全屏底图（390×844 @1× 或 780×1688 @2×），铺在真实内容下面，不替换交互与文字。
// - dialogs 是弹窗纸面底图（透明 PNG），标题 / 正文 / 按钮仍由代码绘制。

// 换一套按参考图生成的素材时，把这里的 candy 换成对应主题 id 即可
const BASE = '/static/ui/candy/'

export const UI_ASSETS = {
  // 总开关：出问题改成 false，全 App 立刻退回 CSS 画法
  enabled: true,
  groups: {
    covers: { enabled: true, files: {} },
    // 注意：pages/home.png 与 pages/notebook.png 是「整屏 UI 效果图」（图里已含本子、页签、＋），
    // 不能当底图铺在真实控件下面，否则会与真实 UI 重影。要接入页面底图，必须另出
    // 「只有纸张/纹理、内容区留空」的背景图，再在下面登记。
    pages: { enabled: true, files: {} },
    // dialogs 同理：只有透明纸面图（不含文字/按钮）才能登记；整屏效果稿不要登记。
    dialogs: { enabled: true, files: {} }
  }
}

export function assetPath(group, name) {
  if (!UI_ASSETS.enabled) return ''
  const g = UI_ASSETS.groups[group]
  if (!g || !g.enabled || !name) return ''
  const file = g.files[name]
  return file ? BASE + file : ''
}

export function coverArt(typeKey) {
  return assetPath('covers', typeKey)
}

export function pageArt(name) {
  return assetPath('pages', name)
}

export function dialogArt(name) {
  return assetPath('dialogs', name)
}
