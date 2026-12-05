<template>
  <view class="paper-card card-pet">
    <view class="tape"></view>
    <view class="pet-sub" v-if="d.subtype === 'walk'">
      <view class="walk-head">
        <text class="pet-date">{{ shortDayText(d.date) }}</text>
        <text class="pet-week">{{ weekdayText(d.date) }}</text>
        <text class="walk-state" :class="{ off: d.walked === false }">{{ d.walked === false ? '没遛' : '遛了' }}</text>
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
        <text class="pet-date">{{ shortDayText(record.occurredAt) }}</text>
      </view>
      <view class="status-chips" v-if="healthList.length">
        <text class="health-chip" v-for="(h, i) in healthList" :key="i">{{ h }}</text>
      </view>
    </view>
  </view>
</template>

<script>
import cardMixin from '@/common/card-mixin.js'
import { resolvePath } from '@/common/store.js'
import { blocksToText } from '@/common/blocks.js'

export default {
  components: {},
  name: 'PetCard',
  mixins: [cardMixin],
  computed: {
    // 健康事项：新数据是勾选数组，老数据可能是文本块，都兼容
    healthList() {
      const v = this.d.health
      if (Array.isArray(v)) {
        const out = []
        v.forEach(function (x) {
          if (typeof x === 'string' && x.trim()) out.push(x.trim())
          else if (x && x.t === 'text' && x.v) out.push(x.v)
        })
        return out
      }
      const txt = blocksToText(v)
      return txt ? [txt] : []
    }
  },
  methods: {
    srcOf(rel) { return resolvePath(rel) }
  }
}
</script>

<style>
.card-pet { padding-top: 26rpx; }
.walk-head { display: flex; align-items: baseline; }
.pet-date { font-size: 30rpx; color: var(--primary, #9A6B45); }
.pet-week { margin-left: 10rpx; font-size: 22rpx; color: var(--muted, #D2BC96); }
.walk-state {
  margin-left: auto; font-size: 21rpx; color: var(--card-soft, #FFFDF4); background-color: var(--green, #A5B494);
  border-radius: 14rpx; padding: 2rpx 14rpx;
}
.walk-state.off { background-color: var(--muted, #C4B8A8); color: var(--card-soft, #FFFDF4); }
.walk-meta { display: flex; flex-wrap: wrap; margin-top: 8rpx; }
.meta-chip { font-size: 23rpx; color: var(--green, #A5B494); margin-right: 14rpx; }
.walk-photo { width: 100%; border-radius: 14rpx; margin-top: 12rpx; border: 2rpx solid var(--muted, #D2BC96); }
.weight-row { display: flex; align-items: flex-end; }
.weight-num { font-size: 64rpx; color: var(--green, #A5B494); line-height: 1; }
.weight-unit { font-size: 26rpx; color: var(--muted, #D2BC96); margin-left: 8rpx; }
.status-head { display: flex; align-items: baseline; justify-content: space-between; }
.status-title { font-size: 32rpx; color: var(--ink, #6B4F3F); }
.status-chips { display: flex; flex-wrap: wrap; margin-top: 12rpx; }
.health-chip {
  font-size: 23rpx; color: var(--green, #7C8C6C); border: 2rpx solid var(--green, #A5B494);
  border-radius: 16rpx; padding: 4rpx 16rpx; margin: 0 10rpx 10rpx 0;
}
</style>
