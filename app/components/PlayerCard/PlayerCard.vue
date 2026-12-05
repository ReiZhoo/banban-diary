<template>
  <view class="card-player">
    <view class="player-top">
      <view class="player-cover">
        <image v-if="hasText(d.cover)" class="cover-img" :src="srcOf(d.cover)" mode="aspectFill"></image>
        <view v-else class="cover-fallback">♪</view>
      </view>
      <view class="player-info">
        <text class="p-name">{{ d.name }}</text>
        <text class="p-artist" v-if="hasText(d.artist)">{{ d.artist }}</text>
        <view class="p-bar">
          <view class="p-bar-fill" :style="{ width: barWidth }"></view>
          <view class="p-dot" :style="{ left: barWidth }"></view>
        </view>
        <view class="p-controls">
          <text class="p-time">0:00</text>
          <view class="p-play">▶</view>
          <text class="p-time">{{ totalText }}</text>
        </view>
        <text class="p-date">{{ shortDayText(record.occurredAt) }}</text>
      </view>
    </view>
    <view class="p-review" v-if="hasBlocks(d.review)">
      <block-view :value="d.review"></block-view>
    </view>
  </view>
</template>

<script>
import cardMixin from '@/common/card-mixin.js'
import { resolvePath } from '@/common/store.js'

import BlockView from '@/components/BlockView/BlockView.vue'

export default {
  components: { BlockView },
  name: 'PlayerCard',
  mixins: [cardMixin],
  computed: {
    barWidth() {
      const v = this.ratingOf(this.d.rating)
      const pct = Math.max(6, Math.min(100, (v / 5) * 100))
      return pct + '%'
    },
    totalText() {
      const v = this.ratingOf(this.d.rating) || 0
      return '★' + v.toFixed(1)
    }
  },
  methods: {
    srcOf(rel) { return resolvePath(rel) }
  }
}
</script>

<style>
.card-player {
  margin: 20rpx 0; background-color: var(--card-soft, #FFF9EC);
  border: 3rpx solid var(--line, #D9C6A6); border-radius: 30rpx 12rpx 28rpx 14rpx / 14rpx 28rpx 12rpx 30rpx;
  padding: 24rpx;
}
.player-top { display: flex; }
.player-cover {
  width: 190rpx; height: 190rpx; border-radius: 20rpx; overflow: hidden;
  background-color: var(--bg-soft, #F1E4CD); border: 3rpx solid var(--line, #D9C6A6);
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.cover-img { width: 100%; height: 100%; }
.cover-fallback { font-size: 90rpx; color: var(--muted, #D2BC96); }
.player-info { flex: 1; min-width: 0; margin-left: 24rpx; display: flex; flex-direction: column; }
.p-name { font-size: 36rpx; color: var(--ink-strong, #4F3A2E); word-break: break-all; }
.p-artist { font-size: 24rpx; color: var(--ink-soft, #A58B6B); margin-top: 4rpx; }
.p-bar {
  position: relative; height: 8rpx; background-color: var(--line-soft, #EADCC4); border-radius: 4rpx;
  margin-top: 26rpx; width: 100%;
}
.p-bar-fill { height: 8rpx; background-color: var(--accent, #E09A66); border-radius: 4rpx; }
.p-dot {
  position: absolute; top: -6rpx; width: 20rpx; height: 20rpx; border-radius: 50%;
  background-color: var(--accent, #E09A66); margin-left: -10rpx;
}
.p-controls { display: flex; align-items: center; justify-content: space-between; margin-top: 14rpx; }
.p-time { font-size: 22rpx; color: var(--muted, #D2BC96); }
.p-play {
  width: 64rpx; height: 64rpx; line-height: 60rpx; text-align: center;
  border-radius: 50%; background-color: var(--primary, #9A6B45); color: var(--card, #FFF7DE); font-size: 26rpx;
}
.p-date { margin-top: 8rpx; font-size: 20rpx; color: var(--muted, #D2BC96); }
.p-review { margin-top: 16rpx; padding-top: 12rpx; border-top: 2rpx dashed var(--line-soft, #E6D6BA); }
.p-review .bv-line { font-size: 27rpx; color: #7A5B47; }
</style>
