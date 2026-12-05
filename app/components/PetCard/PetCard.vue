<template>
  <view class="paper-card card-pet">
    <view class="tape"></view>
    <view class="pet-sub" v-if="d.subtype === 'walk'">
      <view class="walk-head">
        <text class="pet-date">{{ shortDayText(d.date) }}</text>
        <text class="pet-week">{{ weekdayText(d.date) }}</text>
      </view>
      <view class="walk-meta">
        <text v-if="hasText(d.duration)" class="meta-chip">🕘 {{ numberText(d.duration) }} 分钟</text>
        <text v-if="hasText(d.place)" class="meta-chip">📍 {{ d.place }}</text>
      </view>
      <image v-if="hasText(d.photo)" class="walk-photo" :src="srcOf(d.photo)" mode="widthFix"></image>
    </view>

    <view class="pet-sub" v-else-if="d.subtype === 'weight'">
      <view class="weight-row">
        <text class="weight-num">{{ numberText(d.weight) }}</text>
        <text class="weight-unit">kg</text>
      </view>
      <text class="pet-date">{{ fullTimeText(d.date) }}</text>
    </view>

    <view class="pet-sub" v-else>
      <view class="status-head">
        <text class="status-title">状态卡</text>
        <text v-if="hasText(d.weight)" class="status-weight">{{ numberText(d.weight) }} kg</text>
      </view>
      <view class="status-body" v-if="hasBlocks(d.health)">
        <block-view :value="d.health"></block-view>
      </view>
    </view>
  </view>
</template>

<script>
import cardMixin from '@/common/card-mixin.js'
import { resolvePath } from '@/common/store.js'

import BlockView from '@/components/BlockView/BlockView.vue'

export default {
  components: { BlockView },
  name: 'PetCard',
  mixins: [cardMixin],
  methods: {
    srcOf(rel) { return resolvePath(rel) }
  }
}
</script>

<style>
.card-pet { padding-top: 26rpx; }
.walk-head { display: flex; align-items: baseline; }
.pet-date { font-size: 30rpx; color: #9A6B45; }
.pet-week { margin-left: 10rpx; font-size: 22rpx; color: #D2BC96; }
.walk-meta { display: flex; flex-wrap: wrap; margin-top: 8rpx; }
.meta-chip { font-size: 23rpx; color: #A5B494; margin-right: 14rpx; }
.walk-photo { width: 100%; border-radius: 14rpx; margin-top: 12rpx; border: 2rpx solid #D2BC96; }
.weight-row { display: flex; align-items: flex-end; }
.weight-num { font-size: 64rpx; color: #A5B494; line-height: 1; }
.weight-unit { font-size: 26rpx; color: #D2BC96; margin-left: 8rpx; }
.status-head { display: flex; align-items: center; justify-content: space-between; }
.status-title { font-size: 32rpx; color: #6B4F3F; }
.status-weight { font-size: 32rpx; color: #A5B494; }
.status-body { margin-top: 10rpx; }
</style>
