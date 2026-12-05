<template>
  <view class="card-book">
    <image class="bk-bg" :src="bgSrc" mode="scaleToFill"></image>

    <!-- 左页：书名 / 评分 / 作者 -->
    <view class="bk-page bk-left">
      <text class="bk-title">{{ d.name }}</text>
      <view class="bk-rating" v-if="ratingOf(d.rating)">
        <rating-stars :value="ratingOf(d.rating)" :size="20" readonly :show-value="false"></rating-stars>
      </view>
      <text class="bk-author" v-if="hasText(d.creator)">{{ d.creator }}</text>
    </view>

    <!-- 右页：日期 / 遍数 / 价格 / 标签 / 感想 -->
    <view class="bk-page bk-right">
      <view class="bk-meta" v-if="d.read_at || hasText(d.times) || hasText(moneyText(d.price))">
        <text v-if="d.read_at" class="bk-row">{{ fullTimeText(d.read_at) }}</text>
        <text v-if="hasText(d.times)" class="bk-row">{{ d.times }}</text>
        <text v-if="hasText(moneyText(d.price))" class="bk-row">{{ moneyText(d.price) }}</text>
      </view>
      <view class="bk-tags" v-if="d.tag && d.tag.length">
        <text class="bk-tag" v-for="(t, i) in d.tag" :key="i">{{ t }}</text>
      </view>
      <view class="bk-review" v-if="hasBlocks(d.review)">
        <block-view :value="d.review"></block-view>
      </view>
    </view>
  </view>
</template>

<script>
import cardMixin from '@/common/card-mixin.js'
import { getThemeId, themeById } from '@/common/themes.js'

import BlockView from '@/components/BlockView/BlockView.vue'
import RatingStars from '@/components/RatingStars/RatingStars.vue'

// 书页填白色（比主题底色亮一档，纸面感）
const PAGE_FILL = '#FFFDF8'

// 摊开书线稿：外框色由主题的 line token 决定，所以按当前主题动态生成 SVG。
// 曲线按参考图逐列采样拟合：页顶/页底各两段三次贝塞尔（起点切线 -1，峰顶切线水平），620×340。
function spreadSvg(line) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 340">'
    // 书页白色填充
    + '<g fill="' + PAGE_FILL + '" stroke="none">'
    + '<path d="M4 45.6 C44 5.6 110 0 151 0 C191 0 272 14 298 27 L298 313 C272 300 191 285 151 285 C110 285 34 297 4 336 Z"/>'
    + '<path d="M616 45.6 C576 5.6 510 0 469 0 C429 0 348 14 322 27 L322 313 C348 300 429 285 469 285 C510 285 576 297 616 336 Z"/>'
    + '<path d="M298 27 Q310 33 322 27 L322 313 Q310 307 298 313 Z"/>'
    + '</g>'
    // 外框：两页轮廓（书脊侧开口）+ 书脊槽
    + '<g fill="none" stroke="' + line + '" stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M4 45.6 C44 5.6 110 0 151 0 C191 0 272 14 298 27 L298 313 C272 300 191 285 151 285 C110 285 34 297 4 336 Z" stroke-width="4.2"/>'
    + '<path d="M616 45.6 C576 5.6 510 0 469 0 C429 0 348 14 322 27 L322 313 C348 300 429 285 469 285 C510 285 576 297 616 336 Z" stroke-width="4.2"/>'
    + '<path d="M298 27 Q310 33 322 27 L322 313 Q310 307 298 313 Z" stroke-width="3.4"/>'
    + '</g>'
    // 内页线：直接用外轮廓等比内缩（transform 保形），保证永远落在框内
    + '<g fill="none" stroke="' + line + '" stroke-opacity="0.5" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M4 45.6 C44 5.6 110 0 151 0 C191 0 272 14 298 27 L298 313 C272 300 191 285 151 285 C110 285 34 297 4 336" transform="translate(151 168) scale(0.875) translate(-151 -168)"/>'
    + '<path d="M616 45.6 C576 5.6 510 0 469 0 C429 0 348 14 322 27 L322 313 C348 300 429 285 469 285 C510 285 576 297 616 336" transform="translate(469 168) scale(0.875) translate(-469 -168)"/>'
    + '</g>'
    + '</svg>'
}

// 读后感：整张线稿摊开书，内容落在左右页的页边留白内。
// 卡片宽高比与线稿一致（620:340），换主题时外框色跟着变。
export default {
  components: { BlockView, RatingStars },
  name: 'BookSpreadCard',
  mixins: [cardMixin],
  data() {
    return { themeId: getThemeId() }
  },
  computed: {
    bgSrc() {
      const t = themeById(this.themeId)
      const line = (t.colors && t.colors.line) || '#C9B79A'
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(spreadSvg(line))
    }
  },
  mounted() {
    try { uni.$on('theme:changed', this.onThemeChanged) } catch (e) {}
  },
  beforeDestroy() {
    try { uni.$off('theme:changed', this.onThemeChanged) } catch (e) {}
  },
  methods: {
    onThemeChanged(id) {
      if (id) this.themeId = id
    }
  }
}
</script>

<style>
/* 卡片固定宽高比 620:340，rows 列表与详情页宽度都是 702rpx → 高 385rpx */
.card-book { position: relative; margin: 22rpx 8rpx; height: 385rpx; }
.bk-bg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; z-index: 0; }

/* 两页内容区：必须落在「内页线」的内侧，不能只按卡片外框百分比算。
   内页线是外轮廓按 scale(0.875) 绕各自中心内缩的：
   左页内页线 x≈22.4~279.6（中心 151），右页 x≈340.4~576.6（中心 458.5）。
   下面两块的左右边界分别落在各自内页线内侧 4~5px 处，且保持内容块与内页线同心。 */
.bk-page {
  position: absolute; top: 68rpx; height: 229rpx; z-index: 2;
  display: flex; flex-direction: column; overflow: hidden;
}
.bk-left { left: 4.5%; right: 55.8%; align-items: center; justify-content: center; }
/* 右页再往内收 1%：内页线的左侧竖线紧邻书脊，文字贴着它看起来就是「重合」；
   右侧同步收到 8.2%，让虚线分隔线与右框线之间也留出相近的留白 */
.bk-right { left: 58%; right: 8.2%; justify-content: flex-start; }

.bk-title {
  font-size: 30rpx; color: #55402F; text-align: center; line-height: 1.35;
  max-width: 100%; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2;
  -webkit-box-orient: vertical; word-break: break-word;
}
.bk-rating { margin-top: 10rpx; max-width: 100%; display: flex; justify-content: center; }
/* 星星整体缩在左页内，不再压到书脊 */
.bk-rating .star-box { width: 24rpx; height: 28rpx; margin-right: 2rpx; }
.bk-rating .star-bg, .bk-rating .star-on { font-size: 22rpx; width: 24rpx; }
.bk-rating .star-fill { height: 28rpx; }
.bk-rating .num { display: none; }
.bk-author { margin-top: 8rpx; font-size: 20rpx; color: #A08363; max-width: 100%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }

.bk-meta { display: flex; flex-direction: column; }
.bk-row { font-size: 18rpx; color: #A08363; line-height: 1.45; word-break: break-all; }
.bk-tags { display: flex; flex-wrap: wrap; margin-top: 4rpx; }
.bk-tag {
  font-size: 17rpx; color: #7C9464; border: 2rpx solid #9BB183;
  border-radius: 8rpx; padding: 0 7rpx; margin: 3rpx 5rpx 0 0; line-height: 1.5;
}
.bk-review { margin-top: 6rpx; padding-top: 6rpx; border-top: 2rpx dashed #E3D5C2; overflow: hidden; }
.bk-review .bv-text {
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
  word-break: break-word;
}
.bk-review .bv-line { font-size: 21rpx; color: #6E6A58; line-height: 1.45; }
</style>
