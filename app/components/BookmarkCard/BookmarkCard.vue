<template>
  <view class="card-bookmark">
    <view class="bookmark-hole"></view>
    <view class="tassel"></view>
    <view class="bm-title">{{ d.name }}</view>
    <view class="bm-rating">
      <rating-stars :value="ratingOf(d.rating)" readonly :show-value="!thumb"></rating-stars>
    </view>
    <view class="bm-meta" v-if="hasText(d.creator) || d.read_at || hasText(d.times)">
      <text v-if="hasText(d.creator)" class="bm-row">{{ d.creator }}</text>
      <text v-if="d.read_at" class="bm-row">{{ fullTimeText(d.read_at) }}</text>
      <text v-if="hasText(d.times)" class="bm-row">{{ d.times }}</text>
    </view>
    <view class="bm-tags" v-if="d.tag && d.tag.length">
      <text class="bm-tag" v-for="(t, i) in d.tag" :key="i">{{ t }}</text>
    </view>
    <view class="bm-review" v-if="hasBlocks(d.review)">
      <block-view :value="d.review"></block-view>
    </view>
    <view class="bm-price" v-if="hasText(moneyText(d.price))">{{ moneyText(d.price) }}</view>
  </view>
</template>

<script>
import cardMixin from '@/common/card-mixin.js'

import BlockView from '@/components/BlockView/BlockView.vue'
import RatingStars from '@/components/RatingStars/RatingStars.vue'

export default {
  components: { BlockView, RatingStars },
  name: 'BookmarkCard',
  mixins: [cardMixin]
}
</script>

<style>
.card-bookmark {
  position: relative; margin: 20rpx auto; width: 92%;
  background-color: var(--card-soft, #FFF9EC);
  border: 3rpx solid var(--green, #A5B494);
  border-radius: 20rpx 20rpx 60rpx 60rpx;
  padding: 44rpx 26rpx 30rpx;
}
.bookmark-hole {
  position: absolute; top: 14rpx; left: 50%; margin-left: -9rpx;
  width: 18rpx; height: 18rpx; border-radius: 50%;
  background-color: var(--bg, #FDF9F0); border: 3rpx solid var(--green, #A5B494);
}
.tassel {
  position: absolute; top: 0; left: 50%; margin-left: -2rpx;
  width: 4rpx; height: 14rpx; background-color: var(--green, #A5B494);
}
.bm-title { font-size: 38rpx; color: var(--ink-strong, #4F3A2E); text-align: center; margin-bottom: 10rpx; }
.bm-rating { display: flex; justify-content: center; }
.bm-meta { display: flex; flex-direction: column; align-items: center; margin-top: 10rpx; }
.bm-row { font-size: 23rpx; color: var(--ink-soft, #A58B6B); line-height: 1.6; }
.bm-tags { display: flex; justify-content: center; flex-wrap: wrap; margin-top: 8rpx; }
.bm-tag {
  font-size: 20rpx; color: var(--green, #A5B494); border: 2rpx solid var(--green, #A5B494);
  border-radius: 12rpx; padding: 0 10rpx; margin: 0 6rpx;
}
.bm-review { margin-top: 14rpx; padding-top: 12rpx; border-top: 2rpx dashed #DDE4D3; }
.bm-review .bv-line { font-size: 26rpx; color: #6B6F5A; }
.bm-price { text-align: center; margin-top: 14rpx; font-size: 26rpx; color: var(--green, #A5B494); }
</style>
