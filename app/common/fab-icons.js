// 本子右下角「新建」图标清单。
// 这里只用来判断「这个本子有没有专属图标」（模板里 `:class="'fab-ic-' + type"`），
// 真正渲染走 notebook.vue 的 CSS：`.fab-ic-<type> { background-image: url('../../static/fab/<type>.png') }`。
//
// 为什么不用 <image> 或 inline style（都实测失败过）：
//   1. inline style 塞几十 KB 的 base64 → 安卓 WebView 整段 style 解析失败，元素透明（点击却有效）；
//   2. -webkit-mask 裁图 → 合成层随重绘时有时无，表现成「偶发消失」；
//   3. <image :src="..."> 动态绑定 → 在 position:fixed 的浮动按钮容器里根本不渲染，
//      绝对路径 /static/... 和相对路径 ../../static/... 都一样（容器背景正常、图片一张不出）。
// 现在由 CSS 背景图承担：url() 里的相对路径在编译期被 uni 的 getUrl 转成 app-plus 正确地址。
//
// 图标已离线处理：按 alpha bbox 裁掉透明边、留 8% 呼吸位、最长边缩到 300px。
// 换图时按同样流程重裁，CSS 与代码都不用改。
export const FAB_ICONS = {
  diary: '/static/fab/diary.png',
  drink: '/static/fab/drink.png',
  pet: '/static/fab/pet.png',
  recipe: '/static/fab/recipe.png',
  review: '/static/fab/review.png',
  shopping: '/static/fab/shopping.png',
  travel: '/static/fab/travel.png'
}
