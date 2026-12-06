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
          <view class="item-sub" v-if="hasText(it.qty) || hasText(it.rating) || it.repurchase || it.stockpile || (it.tags && it.tags.length)">
            <text class="qty" v-if="hasText(it.qty)">×{{ numberText(it.qty) }}</text>
            <text class="rating" v-if="hasText(it.rating)">{{ it.rating }}</text>
            <text class="chip" v-if="it.repurchase">回购</text>
          <text class="chip" v-for="(t, ti) in (it.tags || [])" :key="ti">{{ t }}</text>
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
/* 锯齿边：纸色半圆压在同色系深一点的底上，边缘才看得出来 */
.serrate {
  height: 18rpx;
  background-color: var(--line-soft, #DCC0A0);
  background-image: radial-gradient(circle at 50% 100%, var(--card-soft, #FFFDF7) 0 10rpx, transparent 11rpx);
  background-size: 24rpx 18rpx;
  background-repeat: repeat-x;
}
.serrate.bottom {
  transform: rotate(180deg);
  background-color: var(--line-soft, #DCC0A0);
}
.receipt-body {
  background-color: var(--card-soft, #FFFDF7);
  border-left: 3rpx dashed var(--line, #C9A87C);
  border-right: 3rpx dashed var(--line, #C9A87C);
  padding: 20rpx 26rpx;
}
.shop { text-align: center; font-size: 36rpx; color: var(--ink, #6B4F3F); letter-spacing: 2rpx; }
.meta { display: flex; justify-content: center; align-items: center; margin: 10rpx 0 18rpx; }
.meta-text { font-size: 23rpx; color: var(--ink-soft, #A58B6B); }
.tag {
  margin-left: 12rpx; font-size: 22rpx; color: var(--primary, #9A6B45);
  border: 2rpx solid var(--muted, #D2BC96); border-radius: 14rpx; padding: 0 10rpx;
}
.item { padding: 10rpx 0; border-bottom: 2rpx dashed var(--line-soft, #EFE2CA); }
.item:last-child { border-bottom: none; }
.item-line { display: flex; justify-content: space-between; align-items: baseline; }
.item-name { font-size: 30rpx; color: var(--ink-strong, #4F3A2E); }
.item-price { font-size: 28rpx; color: var(--primary, #9A6B45); }
.item-sub { display: flex; align-items: center; margin-top: 4rpx; }
.qty { font-size: 22rpx; color: var(--ink-soft, #A58B6B); margin-right: 12rpx; }
.rating { font-size: 22rpx; color: var(--ink-soft, #A58B6B); margin-right: 12rpx; }
.chip {
  font-size: 20rpx; color: var(--accent, #E09A66); border: 2rpx solid var(--accent, #E09A66);
  border-radius: 12rpx; padding: 0 10rpx; margin-right: 10rpx;
}
.note { margin-top: 16rpx; padding-top: 12rpx; border-top: 2rpx dashed var(--line-soft, #EFE2CA); }
.receipt-foot { text-align: center; color: var(--muted, #D2BC96); font-size: 22rpx; margin-top: 18rpx; letter-spacing: 4rpx; }
</style>
