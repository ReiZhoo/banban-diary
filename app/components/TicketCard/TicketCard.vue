<template>
  <view class="card-ticket">
    <view class="ticket-main">
      <view class="ticket-head">观 影 票</view>
      <view class="ticket-title">{{ d.name }}</view>
      <view class="ticket-rating">
        <rating-stars :value="ratingOf(d.rating)" readonly :show-value="!thumb"></rating-stars>
      </view>
      <view class="ticket-meta">
        <text v-if="hasText(d.creator)" class="row">导演/作者 {{ d.creator }}</text>
        <text v-if="d.watched_at" class="row">{{ fullTimeText(d.watched_at) }}</text>
        <text v-if="hasText(d.times)" class="row">{{ d.times }}</text>
        <view class="tags" v-if="d.tag && d.tag.length">
          <text class="tag" v-for="(t, i) in d.tag" :key="i">{{ t }}</text>
        </view>
      </view>
      <view class="ticket-review" v-if="hasBlocks(d.review)">
        <block-view :value="d.review"></block-view>
      </view>
    </view>
    <view class="ticket-stub">
      <view class="notch top"></view>
      <view class="dash"></view>
      <view class="stub-price" v-if="hasText(moneyText(d.price))">{{ moneyText(d.price) }}</view>
      <view class="stub-code">NO.{{ (record.id || '').slice(-4) }}</view>
      <view class="notch bottom"></view>
    </view>
  </view>
</template>

<script>
import cardMixin from '@/common/card-mixin.js'

import BlockView from '@/components/BlockView/BlockView.vue'
import RatingStars from '@/components/RatingStars/RatingStars.vue'

export default {
  components: { BlockView, RatingStars },
  name: 'TicketCard',
  mixins: [cardMixin]
}
</script>

<style>
.card-ticket {
  display: flex; margin: 20rpx 0; background-color: var(--card-soft, #FFF9EC);
  border: 3rpx solid var(--line, #D9C6A6);
  border-radius: 18rpx 26rpx 18rpx 26rpx;
  overflow: hidden;
}
.ticket-main { flex: 1; min-width: 0; padding: 24rpx 24rpx 22rpx; }
.ticket-head { font-size: 22rpx; letter-spacing: 8rpx; color: var(--danger, #C0654A); }
.ticket-title { font-size: 40rpx; color: var(--ink-strong, #4F3A2E); margin: 8rpx 0 6rpx; word-break: break-all; }
.ticket-rating { margin-bottom: 10rpx; }
.ticket-meta { display: flex; flex-direction: column; }
.row { font-size: 24rpx; color: var(--ink-soft, #A58B6B); line-height: 1.6; word-break: break-all; }
.tags { display: flex; flex-wrap: wrap; margin-top: 6rpx; }
.tag {
  font-size: 20rpx; color: var(--green, #A5B494); border: 2rpx solid var(--green, #A5B494);
  border-radius: 12rpx; padding: 0 10rpx; margin-right: 8rpx;
}
.ticket-review { margin-top: 14rpx; padding-top: 12rpx; border-top: 2rpx dashed var(--line-soft, #E6D6BA); }
.ticket-review .bv-line { font-size: 27rpx; color: #7A5B47; }
.ticket-stub {
  position: relative; width: 132rpx; flex-shrink: 0; border-left: 3rpx dashed var(--line, #D9C6A6);
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  padding: 20rpx 8rpx;
}
.notch {
  position: absolute; width: 30rpx; height: 30rpx; border-radius: 50%;
  background-color: var(--bg, #FDF9F0); border: 3rpx solid var(--line, #D9C6A6);
}
.notch.top { top: -20rpx; left: -18rpx; }
.notch.bottom { bottom: -20rpx; left: -18rpx; }
.stub-price { font-size: 28rpx; color: var(--danger, #C0654A); }
.stub-code { margin-top: 10rpx; font-size: 19rpx; color: var(--muted, #D2BC96); }
</style>
