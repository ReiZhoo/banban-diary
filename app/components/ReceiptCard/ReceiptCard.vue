<template>
  <view class="card-receipt">
    <view class="serrate"></view>
    <view class="receipt-body">
      <view class="shop">{{ d.shop }}</view>
      <view class="meta">
        <text v-if="d.purchased_at" class="meta-text">{{ fullTimeText(d.purchased_at) }}</text>
        <text v-if="hasText(d.category)" class="tag">{{ d.category }}</text>
      </view>
      <view class="items">
        <view class="item" v-for="(it, i) in d.items || []" :key="i">
          <view class="item-line">
            <text class="item-name">{{ it.name }}</text>
            <text class="item-price" v-if="it.price !== null && it.price !== undefined && it.price !== ''">{{ moneyText(it.price) }}</text>
          </view>
          <view class="item-sub" v-if="hasText(it.qty) || hasText(it.rating) || it.repurchase || it.stockpile">
            <text class="qty" v-if="hasText(it.qty)">×{{ numberText(it.qty) }}</text>
            <text class="rating" v-if="hasText(it.rating)">{{ it.rating }}</text>
            <text class="chip" v-if="it.repurchase">回购</text>
            <text class="chip" v-if="it.stockpile">囤货</text>
          </view>
        </view>
      </view>
      <view class="note" v-if="hasBlocks(d.note)">
        <block-view :value="d.note"></block-view>
      </view>
      <view class="receipt-foot">- - - - - - - - - - - - - -</view>
    </view>
    <view class="serrate bottom"></view>
  </view>
</template>

<script>
import cardMixin from '@/common/card-mixin.js'

import BlockView from '@/components/BlockView/BlockView.vue'

export default {
  components: { BlockView },
  name: 'ReceiptCard',
  mixins: [cardMixin]
}
</script>

<style>
.card-receipt { margin: 20rpx 0; }
.serrate {
  height: 16rpx;
  background-image: linear-gradient(45deg, #FFFDF7 25%, transparent 25%, transparent 75%, #FFFDF7 75%),
    linear-gradient(45deg, #FFFDF7 25%, transparent 25%, transparent 75%, #FFFDF7 75%);
  background-size: 24rpx 24rpx;
  background-position: 0 0, 12rpx 12rpx;
  background-color: transparent;
}
.serrate.bottom { transform: rotate(180deg); }
.receipt-body {
  background-color: #FFFDF7;
  border-left: 3rpx dashed #E3D2B4;
  border-right: 3rpx dashed #E3D2B4;
  padding: 20rpx 26rpx;
}
.shop { text-align: center; font-size: 36rpx; color: #6B4F3F; letter-spacing: 2rpx; }
.meta { display: flex; justify-content: center; align-items: center; margin: 10rpx 0 18rpx; }
.meta-text { font-size: 23rpx; color: #A58B6B; }
.tag {
  margin-left: 12rpx; font-size: 22rpx; color: #9A6B45;
  border: 2rpx solid #D2BC96; border-radius: 14rpx; padding: 0 10rpx;
}
.item { padding: 10rpx 0; border-bottom: 2rpx dashed #EFE2CA; }
.item:last-child { border-bottom: none; }
.item-line { display: flex; justify-content: space-between; align-items: baseline; }
.item-name { font-size: 30rpx; color: #4F3A2E; }
.item-price { font-size: 28rpx; color: #9A6B45; }
.item-sub { display: flex; align-items: center; margin-top: 4rpx; }
.qty { font-size: 22rpx; color: #A58B6B; margin-right: 12rpx; }
.rating { font-size: 22rpx; color: #A58B6B; margin-right: 12rpx; }
.chip {
  font-size: 20rpx; color: #E09A66; border: 2rpx solid #E09A66;
  border-radius: 12rpx; padding: 0 10rpx; margin-right: 10rpx;
}
.note { margin-top: 16rpx; padding-top: 12rpx; border-top: 2rpx dashed #EFE2CA; }
.receipt-foot { text-align: center; color: #D2BC96; font-size: 22rpx; margin-top: 18rpx; letter-spacing: 4rpx; }
</style>
