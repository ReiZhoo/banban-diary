<template>
  <view class="paper-card card-diary">
    <view class="tape"></view>
    <view class="diary-date">
      <text class="date-main">{{ shortDayText(d.date) }}</text>
      <text class="date-sub">{{ weekdayText(d.date) }}</text>
    </view>
    <block-view v-if="hasBlocks(d.content)" :value="d.content"></block-view>
    <view class="diary-doodle" v-if="!thumb">✿</view>
  </view>
</template>

<script>
import cardMixin from '@/common/card-mixin.js'

import BlockView from '@/components/BlockView/BlockView.vue'

export default {
  components: { BlockView },
  name: 'DiaryCard',
  mixins: [cardMixin]
}
</script>

<style>
.card-diary { padding-top: 30rpx; }
.diary-date { display: flex; align-items: baseline; margin-bottom: 14rpx; }
.date-main { font-size: 38rpx; color: var(--primary, #9A6B45); }
.date-sub { margin-left: 14rpx; font-size: 24rpx; color: var(--muted, #D2BC96); }
.diary-doodle { position: absolute; right: 24rpx; bottom: 18rpx; color: var(--muted, #D2BC96); font-size: 34rpx; opacity: 0.6; }
</style>
