<template>
  <view class="card-drink">
    <view class="tag-body">
      <view class="tag-hole"></view>
      <view class="drink-name">{{ d.name }}</view>
      <view class="drink-specs">
        <text v-if="sugarText" class="spec">甜 {{ sugarText }}</text>
        <text v-if="iceText" class="spec">冰 {{ iceText }}</text>
      </view>
      <view class="drink-row" v-if="hasText(d.shop) || hasText(moneyText(d.price))">
        <text v-if="hasText(d.shop)" class="shop">{{ d.shop }}</text>
        <text v-if="hasText(moneyText(d.price))" class="price">{{ moneyText(d.price) }}</text>
      </view>
      <text class="drink-date">{{ shortDayText(record.occurredAt) }}</text>
      <view class="drink-review" v-if="hasBlocks(d.review)">
        <block-view :value="d.review"></block-view>
      </view>
    </view>
  </view>
</template>

<script>
import cardMixin from '@/common/card-mixin.js'

import BlockView from '@/components/BlockView/BlockView.vue'

export default {
  components: { BlockView },
  name: 'DrinkTagCard',
  mixins: [cardMixin],
  computed: {
    sugarText() { return this.mergedOption(this.d.sugar, this.d.sugar_extra) },
    iceText() { return this.mergedOption(this.d.ice, this.d.ice_extra) }
  }
}
</script>

<style>
.card-drink { margin: 20rpx 0; }
.tag-body {
  position: relative;
  background-color: #FFF3E2;
  border: 3rpx solid #E09A66;
  border-radius: 46rpx 18rpx 42rpx 20rpx / 20rpx 42rpx 18rpx 46rpx;
  padding: 34rpx 30rpx 26rpx;
  transform: rotate(-0.6deg);
}
.tag-hole {
  position: absolute; top: 16rpx; left: 50%; margin-left: -10rpx;
  width: 20rpx; height: 20rpx; border-radius: 50%;
  border: 3rpx solid #E09A66; background-color: #FDF9F0;
}
.drink-name { font-size: 40rpx; color: #9A6B45; text-align: center; margin-top: 6rpx; }
.drink-specs { display: flex; justify-content: center; flex-wrap: wrap; margin-top: 12rpx; }
.spec {
  font-size: 24rpx; color: #C0654A; border: 2rpx dashed #E09A66;
  border-radius: 16rpx; padding: 2rpx 14rpx; margin: 4rpx 8rpx;
}
.drink-row { display: flex; justify-content: space-between; align-items: center; margin-top: 16rpx; }
.shop { font-size: 26rpx; color: #A58B6B; }
.price { font-size: 30rpx; color: #E09A66; }
.drink-date { display: block; text-align: center; font-size: 20rpx; color: #D2BC96; margin-top: 8rpx; }
.drink-review { margin-top: 14rpx; padding-top: 12rpx; border-top: 2rpx dashed #F0D8C0; }
.drink-review .bv-line { font-size: 27rpx; color: #7A5B47; }
</style>
