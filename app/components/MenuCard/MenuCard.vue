<template>
  <view class="card-menu">
    <view class="menu-head">
      <text class="menu-name">{{ d.name }}</text>
      <text class="menu-date">{{ shortDayText(record.occurredAt) }}</text>
      <view class="menu-meta">
        <text v-if="hasText(d.difficulty)" class="m-chip">{{ d.difficulty }}</text>
        <text v-if="hasText(d.duration)" class="m-chip">{{ d.duration }}</text>
        <rating-stars v-if="ratingOf(d.taste) > 0" :value="ratingOf(d.taste)" readonly></rating-stars>
      </view>
    </view>
    <view class="menu-sec" v-if="hasBlocks(d.ingredients)">
      <text class="sec-label">食材</text>
      <block-view :value="d.ingredients"></block-view>
    </view>
    <view class="menu-sec" v-if="hasBlocks(d.steps)">
      <text class="sec-label">做法</text>
      <block-view :value="d.steps"></block-view>
    </view>
    <view class="menu-review" v-if="hasBlocks(d.review)">
      <text class="sec-label">点评</text>
      <block-view :value="d.review"></block-view>
    </view>
    <view class="menu-dots">· · ·</view>
  </view>
</template>

<script>
import cardMixin from '@/common/card-mixin.js'

import BlockView from '@/components/BlockView/BlockView.vue'
import RatingStars from '@/components/RatingStars/RatingStars.vue'

export default {
  components: { BlockView, RatingStars },
  name: 'MenuCard',
  mixins: [cardMixin]
}
</script>

<style>
.card-menu {
  margin: 20rpx 0; background-color: var(--card-soft, #FFFDF4);
  border: 3rpx solid var(--line-soft, #E0CBA8); border-radius: 8rpx; padding: 26rpx 26rpx 18rpx;
}
.menu-head { border-bottom: 3rpx double var(--line-soft, #E0CBA8); padding-bottom: 14rpx; }
.menu-name { font-size: 42rpx; color: var(--ink-strong, #4F3A2E); letter-spacing: 2rpx; }
.menu-date { display: block; font-size: 20rpx; color: var(--muted, #D2BC96); margin-top: 4rpx; }
.menu-meta { display: flex; align-items: center; margin-top: 10rpx; }
.m-chip {
  font-size: 22rpx; color: var(--accent, #E09A66); border: 2rpx solid var(--accent, #E09A66);
  border-radius: 12rpx; padding: 0 10rpx; margin-right: 10rpx;
}
.menu-sec { margin-top: 16rpx; }
.sec-label { font-size: 23rpx; color: var(--danger, #C0654A); letter-spacing: 2rpx; display: block; margin-bottom: 4rpx; }
.menu-sec .bv-line, .menu-review .bv-line { font-size: 27rpx; color: #6B5A47; }
.menu-review { margin-top: 16rpx; padding-top: 12rpx; border-top: 2rpx dashed var(--line-soft, #EFE2CA); }
.menu-dots { text-align: center; color: var(--muted, #D2BC96); font-size: 26rpx; letter-spacing: 10rpx; margin-top: 10rpx; }
</style>
