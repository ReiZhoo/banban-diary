// 本子右下角「新建」图标清单。
// 只用来判断「这个本子有没有专属图标」（模板里 `:class="'fab-ic-' + type"`）；
// 真正的图以 **data URI 内联**在 common/fab-icons.css 的 `.fab-ic-<type>` 里。
//
// 为什么最终选 data URI（下面四种写法全部实机验证过）：
//   1. inline style 塞几十 KB base64 → 安卓 WebView 整段 style 解析失败，元素透明（点击仍有效）；
//   2. -webkit-mask 裁图 → 合成层随重绘丢失，表现成「偶发消失」；
//   3. <image :src> → 在 position:fixed 浮动容器里不渲染，绝对/相对路径都一样；
//   4. url('../../static/...') 外链背景图 → 首次能显示，返回再进/页面重建后 base URL 变化就掉图。
// data URI 不经过任何路径解析，页面重建、冷启动都稳定。
//
// static/fab/<type>.png 是源文件（按 alpha bbox 裁边、留 8% 呼吸位、最长边 300px）。
// 换图流程：重裁 PNG → 缩到 240px → 转 base64 → 替换 fab-icons.css 里对应那条 url()。
export const FAB_ICONS = {
  diary: '/static/fab/diary.png',
  drink: '/static/fab/drink.png',
  pet: '/static/fab/pet.png',
  recipe: '/static/fab/recipe.png',
  review: '/static/fab/review.png',
  shopping: '/static/fab/shopping.png',
  travel: '/static/fab/travel.png'
}
