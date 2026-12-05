<template>
  <view class="card-book">
    <view class="bk-cover"></view>

    <view class="bk-page bk-left">
      <view class="bk-inner">
        <text class="bk-title">{{ d.name }}</text>
        <view class="bk-rating">
          <rating-stars :value="ratingOf(d.rating)" readonly :show-value="!thumb"></rating-stars>
        </view>
        <text class="bk-author" v-if="hasText(d.creator)">{{ d.creator }}</text>
      </view>
    </view>

    <view class="bk-page bk-right">
      <view class="bk-inner">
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
  </view>
</template>

<script>
import cardMixin from '@/common/card-mixin.js'

import BlockView from '@/components/BlockView/BlockView.vue'
import RatingStars from '@/components/RatingStars/RatingStars.vue'

// 读后感：摊开的书（左页书名+评分，右页作者/日期/标签/感想）
export default {
  components: { BlockView, RatingStars },
  name: 'BookSpreadCard',
  mixins: [cardMixin]
}
</script>

<style>
/* 摊开的书：红色封面 + 米色内页 + 粗描边，页面有弧度 */
.card-book {
  position: relative; margin: 22rpx 0; padding: 12rpx;
  display: flex; align-items: stretch;
}
.bk-cover {
  position: absolute; left: 0; right: 0; top: 10rpx; bottom: 0;
  background-color: #C9564F;
  border: 6rpx solid #2E2A28;
  border-radius: 26rpx 26rpx 34rpx 34rpx;
  box-shadow: 0 8rpx 18rpx rgba(90, 60, 40, 0.18);
}
.bk-page {
  position: relative; width: 50%; z-index: 2;
  background-color: #FFF9E6;
  border: 5rpx solid #2E2A28;
  display: flex; overflow: hidden;
  transform-origin: 50% 100%;
}
.bk-left {
  margin-right: 3rpx;
  border-radius: 52% 5% 46% 58% / 26% 8% 30% 20%;
  transform: rotate(3.5deg);
}
.bk-right {
  margin-left: 3rpx;
  border-radius: 5% 52% 58% 46% / 8% 26% 20% 30%;
  transform: rotate(-3.5deg);
}
.bk-left::after,
.bk-right::after {
  content: ''; position: absolute; top: 10%; bottom: 10%; width: 12rpx; pointer-events: none;
}
.bk-left::after { right: -5rpx; background: linear-gradient(90deg, rgba(80, 60, 40, 0.10), transparent); }
.bk-right::after { left: -5rpx; background: linear-gradient(90deg, transparent, rgba(80, 60, 40, 0.10)); }
.bk-left .bk-inner { display: flex; flex-direction: column; align-items: center; justify-content: center; }
.bk-inner { width: 100%; padding: 26rpx 20rpx; }
.bk-title {
  font-size: 34rpx; color: #4F3A2E; text-align: center; line-height: 1.35;
  max-width: 100%; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2;
  -webkit-box-orient: vertical; word-break: break-word;
}
.bk-rating { margin-top: 14rpx; }
.bk-author { margin-top: 12rpx; font-size: 22rpx; color: #A58B6B; }
.bk-right .bk-inner { display: flex; flex-direction: column; }
.bk-meta { display: flex; flex-direction: column; }
.bk-row { font-size: 21rpx; color: #A58B6B; line-height: 1.55; }
.bk-tags { display: flex; flex-wrap: wrap; margin-top: 6rpx; }
.bk-tag {
  font-size: 18rpx; color: #7C9464; border: 2rpx solid #7C9464;
  border-radius: 10rpx; padding: 0 8rpx; margin: 4rpx 6rpx 0 0;
}
.bk-review { margin-top: 10rpx; padding-top: 10rpx; border-top: 2rpx dashed #DDE4D3; overflow: hidden; }
.bk-review .bv-text {
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
  word-break: break-word;
}
.bk-review .bv-line { font-size: 24rpx; color: #6B6F5A; }
</style>