<template>
  <view class="ds">
    <view class="ds-summary">
      <view class="sum-item">
        <text class="sum-num">{{ stats.total }}</text>
        <text class="sum-label">杯</text>
      </view>
      <view class="sum-item">
        <text class="sum-num">{{ moneyText(stats.spend) }}</text>
        <text class="sum-label">总花费</text>
      </view>
      <view class="sum-item">
        <text class="sum-num">{{ moneyText(stats.avgPrice) }}</text>
        <text class="sum-label">均价</text>
      </view>
    </view>

    <view class="ds-tabs">
      <view class="ds-tab" :class="{ on: mode === 'freq' }" @click="mode = 'freq'">频率</view>
      <view class="ds-tab" :class="{ on: mode === 'name' }" @click="mode = 'name'">名称排行</view>
      <view class="ds-tab" :class="{ on: mode === 'shop' }" @click="mode = 'shop'">店铺排行</view>
    </view>

    <!-- 喝奶茶频率：按日期柱状图 -->
    <view v-if="mode === 'freq'" class="freq">
      <view class="freq-switch">
        <view class="fs" :class="{ on: days === 7 }" @click="days = 7">近 7 天</view>
        <view class="fs" :class="{ on: days === 30 }" @click="days = 30">近 30 天</view>
      </view>
      <view class="bars">
        <view class="bar-col" v-for="(d, i) in series" :key="d.date">
          <text class="bar-num" v-if="d.count">{{ d.count }}</text>
          <view class="bar" :class="{ zero: !d.count }" :style="{ height: barHeight(d.count) }"></view>
          <text class="bar-label" v-if="showLabel(i)">{{ d.label }}</text>
        </view>
      </view>
      <view class="muted freq-tip">最近 {{ days }} 天喝了 {{ sum }} 杯，日均 {{ avgPerDay }} 杯</view>
    </view>

    <!-- 名称 / 店铺排行 -->
    <view v-else class="rank">
      <view class="rank-row" v-for="(r, i) in rankList" :key="r.name">
        <text class="rank-no" :class="{ top: i < 3 }">{{ i + 1 }}</text>
        <view class="rank-main">
          <view class="rank-line">
            <text class="rank-name">{{ r.name }}</text>
            <text class="rank-count">{{ r.count }} 杯</text>
          </view>
          <view class="rank-bar">
            <view class="rank-fill" :style="{ width: pct(r.count) }"></view>
          </view>
        </view>
        <text class="rank-spend" v-if="r.spend">{{ moneyText(r.spend) }}</text>
      </view>
      <view v-if="!rankList.length" class="ds-empty muted">还没有记录</view>
    </view>
  </view>
</template>

<script>
import { drinkStats, dailySeries } from '@/common/drinks.js'
import { formatMoney } from '@/common/util.js'

export default {
  name: 'DrinkStats',
  props: {
    records: { type: Array, default: function () { return [] } }
  },
  data() {
    return { mode: 'freq', days: 30 }
  },
  computed: {
    stats() {
      return drinkStats(this.records)
    },
    series() {
      return dailySeries(this.records, this.days)
    },
    maxCount() {
      let m = 1
      this.series.forEach(function (d) { if (d.count > m) m = d.count })
      return m
    },
    sum() {
      let n = 0
      this.series.forEach(function (d) { n += d.count })
      return n
    },
    avgPerDay() {
      const v = this.sum / (this.days || 1)
      return v >= 0.1 ? v.toFixed(1) : v.toFixed(2)
    },
    rankList() {
      return this.mode === 'name' ? this.stats.byName : this.stats.byShop
    },
    maxRank() {
      let m = 1
      this.rankList.forEach(function (r) { if (r.count > m) m = r.count })
      return m
    }
  },
  methods: {
    moneyText(v) { return formatMoney(v) },
    barHeight(count) {
      if (!count) return '3rpx'
      return Math.round(12 + (count / this.maxCount) * 150) + 'rpx'
    },
    showLabel(i) {
      if (this.days <= 7) return true
      return i % 5 === 0 || i === this.series.length - 1
    },
    pct(count) {
      return Math.max(6, Math.round((count / this.maxRank) * 100)) + '%'
    }
  }
}
</script>

<style>
.ds { margin-top: 8rpx; }
.ds-summary {
  display: flex; background-color: var(--card-soft, #FBFDF4); border: 3rpx solid #D6E0C9;
  border-radius: 22rpx 10rpx 20rpx 12rpx / 12rpx 20rpx 10rpx 22rpx;
  padding: 18rpx 10rpx; margin-bottom: 14rpx;
}
.sum-item { flex: 1; display: flex; flex-direction: column; align-items: center; }
.sum-num { font-size: 34rpx; color: var(--ink, #5F6B4F); }
.sum-label { font-size: 20rpx; color: var(--green, #A5B494); margin-top: 2rpx; }
.ds-tabs { display: flex; justify-content: center; margin-bottom: 12rpx; }
.ds-tab {
  padding: 8rpx 24rpx; margin: 0 8rpx; font-size: 24rpx; color: var(--green, #7C8C6C);
  border: 3rpx solid #CBD6BF; border-radius: 22rpx 10rpx 20rpx 12rpx;
}
.ds-tab.on { background-color: var(--green, #A5B494); color: var(--card-soft, #FFFDF4); border-color: var(--green, #A5B494); }

.freq { background-color: var(--card-soft, #FFFDF4); border: 3rpx solid #E6E0CC; border-radius: 20rpx; padding: 14rpx 12rpx; }
.freq-switch { display: flex; justify-content: flex-end; }
.fs { font-size: 21rpx; color: var(--ink-soft, #B79A72); padding: 4rpx 16rpx; border: 2rpx solid var(--line-soft, #E6D6BA); border-radius: 16rpx; margin-left: 8rpx; }
.fs.on { color: var(--card-soft, #FFFDF4); background-color: var(--accent, #E09A66); border-color: var(--accent, #E09A66); }
.bars { display: flex; align-items: flex-end; justify-content: space-between; height: 220rpx; margin-top: 16rpx; }
.bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; }
.bar-num { font-size: 17rpx; color: var(--line, #C9A87C); margin-bottom: 2rpx; }
.bar {
  width: 62%; max-width: 26rpx; min-height: 3rpx;
  background-color: var(--accent, #E09A66); border-radius: 8rpx 8rpx 2rpx 2rpx;
}
.bar.zero { background-color: var(--line-soft, #EFE2CA); }
.bar-label { font-size: 16rpx; color: var(--line, #C9B79A); margin-top: 6rpx; }
.freq-tip { display: block; text-align: center; margin-top: 10rpx; font-size: 21rpx; }

.rank { background-color: var(--card-soft, #FFFDF4); border: 3rpx solid #E6E0CC; border-radius: 20rpx; padding: 10rpx 16rpx; }
.rank-row { display: flex; align-items: center; padding: 12rpx 0; border-bottom: 2rpx dashed var(--line-soft, #EFE2CA); }
.rank-row:last-child { border-bottom: none; }
.rank-no {
  width: 40rpx; font-size: 26rpx; color: var(--line, #C9B79A); text-align: center;
}
.rank-no.top { color: var(--accent, #E09A66); }
.rank-main { flex: 1; margin: 0 12rpx; }
.rank-line { display: flex; align-items: baseline; justify-content: space-between; }
.rank-name { font-size: 26rpx; color: var(--ink, #6B4F3F); }
.rank-count { font-size: 21rpx; color: var(--green, #A5B494); }
.rank-bar { height: 10rpx; background-color: #F1E8D5; border-radius: 6rpx; margin-top: 6rpx; }
.rank-fill { height: 10rpx; background-color: var(--green, #A5B494); border-radius: 6rpx; }
.rank-spend { font-size: 21rpx; color: var(--ink-soft, #B79A72); }
.ds-empty { text-align: center; padding: 40rpx 0; }
</style>
