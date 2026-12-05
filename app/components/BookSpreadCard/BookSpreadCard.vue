<template>
  <view class="card-book">
    <view class="bk-spine"></view>

    <view class="bk-page bk-left">
      <text class="bk-title">{{ d.name }}</text>
      <view class="bk-rating">
        <rating-stars :value="ratingOf(d.rating)" readonly :show-value="!thumb"></rating-stars>
      </view>
      <text class="bk-author" v-if="hasText(d.creator)">{{ d.creator }}</text>
    </view>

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
.card-book {
  position: relative; margin: 20rpx 0; display: flex;
  background-color: var(--card-soft, #FFF9EC);
  border: 3rpx solid var(--green, #A5B494);
  border-radius: 18rpx 18rpx 22rpx 22rpx;
  box-shadow: 0 6rpx 16rpx rgba(90, 80, 60, 0.10);
  overflow: hidden;
}
.bk-spine {
  position: absolute; left: 50%; top: 0; bottom: 0; width: 10rpx; margin-left: -5rpx;
  background: linear-gradient(90deg, rgba(120, 100, 70, 0.16), rgba(255, 255, 255, 0.6), rgba(120, 100, 70, 0.16));
  z-index: 2;
}
.bk-page { width: 50%; padding: 26rpx 22rpx; min-height: 240rpx; }
.bk-left { display: flex; flex-direction: column; align-items: center; justify-content: center; }
.bk-title {
  font-size: 34rpx; color: var(--ink-strong, #4F3A2E); text-align: center; line-height: 1.35;
  max-width: 100%; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2;
  -webkit-box-orient: vertical; word-break: break-word;
}
.bk-rating { margin-top: 14rpx; }
.bk-author { margin-top: 12rpx; font-size: 22rpx; color: var(--ink-soft, #A58B6B); }
.bk-right { display: flex; flex-direction: column; }
.bk-meta { display: flex; flex-direction: column; }
.bk-row { font-size: 21rpx; color: var(--ink-soft, #A58B6B); line-height: 1.55; }
.bk-tags { display: flex; flex-wrap: wrap; margin-top: 6rpx; }
.bk-tag {
  font-size: 18rpx; color: var(--green, #A5B494); border: 2rpx solid var(--green, #A5B494);
  border-radius: 10rpx; padding: 0 8rpx; margin: 4rpx 6rpx 0 0;
}
.bk-review { margin-top: 10rpx; padding-top: 10rpx; border-top: 2rpx dashed #DDE4D3; overflow: hidden; }
.bk-review .bv-text {
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
  word-break: break-word;
}
.bk-review .bv-line { font-size: 24rpx; color: #6B6F5A; }
</style>
