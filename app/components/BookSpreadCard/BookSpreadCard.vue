<template>
  <view class="card-book">
    <view class="bk-page bk-left">
      <view class="bk-arc bk-top"></view>
      <view class="bk-arc bk-bottom"></view>
      <view class="bk-edge"></view>
      <view class="bk-inner">
        <text class="bk-title">{{ d.name }}</text>
        <view class="bk-rating">
          <rating-stars :value="ratingOf(d.rating)" readonly :show-value="!thumb"></rating-stars>
        </view>
        <text class="bk-author" v-if="hasText(d.creator)">{{ d.creator }}</text>
      </view>
    </view>

    <view class="bk-page bk-right">
      <view class="bk-arc bk-top"></view>
      <view class="bk-arc bk-bottom"></view>
      <view class="bk-edge"></view>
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

    <view class="bk-spine"></view>
  </view>
</template>

<script>
import cardMixin from '@/common/card-mixin.js'

import BlockView from '@/components/BlockView/BlockView.vue'
import RatingStars from '@/components/RatingStars/RatingStars.vue'

// 读后感：线稿摊开书（左右页圆弧 + 中间书脊）
export default {
  components: { BlockView, RatingStars },
  name: 'BookSpreadCard',
  mixins: [cardMixin]
}
</script>

<style>
.card-book {
  position: relative; margin: 24rpx 0; display: flex;
  background-color: rgba(255, 251, 235, 0.72);
  border-radius: 24rpx;
  padding: 6rpx 0;
}
.bk-page { position: relative; width: 50%; padding: 58rpx 22rpx 62rpx; }
.bk-inner { position: relative; z-index: 2; }
.bk-left .bk-inner { display: flex; flex-direction: column; align-items: center; justify-content: center; }
.bk-right .bk-inner { display: flex; flex-direction: column; }
.bk-arc { position: absolute; left: 0; right: 0; height: 56rpx; border-color: #B98A5E; }
.bk-top {
  top: 0;
  border-top: 3rpx solid #B98A5E;
  border-radius: 50% 50% 0 0 / 100% 100% 0 0;
}
.bk-bottom {
  bottom: 0;
  border-bottom: 3rpx solid #B98A5E;
  border-radius: 0 0 50% 50% / 0 0 100% 100%;
}
.bk-edge { position: absolute; top: 52rpx; bottom: 52rpx; width: 3rpx; background-color: #B98A5E; }
.bk-left .bk-edge { left: 0; }
.bk-right .bk-edge { right: 0; }
.bk-spine { position: absolute; left: 50%; top: 22rpx; bottom: 22rpx; width: 3rpx; margin-left: -1.5rpx; background-color: #B98A5E; }
.bk-title {
  font-size: 34rpx; color: #4F3A2E; text-align: center; line-height: 1.35;
  max-width: 100%; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2;
  -webkit-box-orient: vertical; word-break: break-word;
}
.bk-rating { margin-top: 14rpx; }
.bk-author { margin-top: 12rpx; font-size: 22rpx; color: #A58B6B; }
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
