<template>
  <view class="paper-card card-generic">
    <view class="tape tape-green"></view>
    <view class="g-title">{{ d.title }}</view>
    <text class="g-date">{{ shortDayText(record.occurredAt) }}</text>
    <view class="g-body" v-if="hasBlocks(d.content)">
      <block-view :value="d.content"></block-view>
    </view>
  </view>
</template>

<script>
import cardMixin from '@/common/card-mixin.js'

import BlockView from '@/components/BlockView/BlockView.vue'

export default {
  components: { BlockView },
  name: 'GenericCard',
  mixins: [cardMixin]
}
</script>

<style>
.card-generic { padding-top: 26rpx; }
.g-title { font-size: 36rpx; color: var(--ink, #6B4F3F); margin-bottom: 10rpx; }
.g-date { display: block; font-size: 20rpx; color: var(--muted, #D2BC96); margin-bottom: 6rpx; }
.g-body .bv-line { font-size: 28rpx; color: var(--ink, #6B4F3F); }
</style>
