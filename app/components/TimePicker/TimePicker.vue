<template>
  <view v-if="visible" class="tp-mask" @click="cancel">
    <view class="tp-card" @click.stop="noop">
      <view class="tp-title">选择时间</view>
      <view class="tp-preview">{{ pad(hour) }}:{{ pad(minute) }}</view>

      <text class="tp-label">小时</text>
      <scroll-view class="tp-row" scroll-x="true" :scroll-left="hourScroll" :show-scrollbar="false">
        <view
          class="tp-chip"
          v-for="h in 24"
          :key="'h' + h"
          :class="{ on: hour === h - 1 }"
          @click="hour = h - 1"
        >{{ pad(h - 1) }}</view>
      </scroll-view>

      <text class="tp-label">分钟（5 分钟一档，可就近微调）</text>
      <scroll-view class="tp-row" scroll-x="true" :scroll-left="minuteScroll" :show-scrollbar="false">
        <view
          class="tp-chip"
          v-for="m in minuteChips"
          :key="'m' + m"
          :class="{ on: minute - (minute % 5) === m }"
          @click="minute = m"
        >{{ pad(m) }}</view>
      </scroll-view>

      <view class="tp-fine">
        <view class="btn-hand mini" @click="step(-1)">−1 分</view>
        <text class="tp-now">{{ pad(hour) }}:{{ pad(minute) }}</text>
        <view class="btn-hand mini" @click="step(1)">+1 分</view>
      </view>

      <view class="tp-ops">
        <view class="btn-hand half" @click="cancel">取消</view>
        <view class="btn-hand btn-hand-primary half" @click="confirm">确定</view>
      </view>
    </view>
  </view>
</template>

<script>
// 主题化的时间选择：小时/分钟横向候选 + ±1 分钟微调。
export default {
  name: 'TimePicker',
  props: {
    visible: { type: Boolean, default: false },
    value: { type: String, default: '' }
  },
  data() {
    return { hour: 12, minute: 0, hourScroll: 0, minuteScroll: 0 }
  },
  computed: {
    minuteChips() {
      const out = []
      for (let m = 0; m < 60; m += 5) out.push(m)
      return out
    }
  },
  watch: {
    visible(v) {
      if (!v) return
      const parts = /^(\d{1,2}):(\d{2})$/.exec(this.value || '')
      this.hour = parts ? Math.min(23, parseInt(parts[1], 10)) : new Date().getHours()
      this.minute = parts ? Math.min(59, parseInt(parts[2], 10)) : new Date().getMinutes()
      this.$nextTick(() => this.syncScroll())
    }
  },
  methods: {
    noop() {},
    pad(n) { return n < 10 ? '0' + n : '' + n },
    syncScroll() {
      const chip = uni.upx2px(94)
      this.hourScroll = Math.max(0, Math.round(this.hour * chip - uni.upx2px(180)))
      this.minuteScroll = Math.max(0, Math.round((this.minute / 5) * chip - uni.upx2px(180)))
    },
    step(delta) {
      let total = this.hour * 60 + this.minute + delta
      total = (total + 1440) % 1440
      this.hour = Math.floor(total / 60)
      this.minute = total % 60
      this.syncScroll()
    },
    cancel() { this.$emit('cancel') },
    confirm() { this.$emit('confirm', this.pad(this.hour) + ':' + this.pad(this.minute)) }
  }
}
</script>

<style>
.tp-mask {
  position: fixed; left: 0; top: 0; right: 0; bottom: 0; z-index: 940;
  background-color: rgba(60, 40, 30, 0.4);
  display: flex; align-items: center; justify-content: center; padding: 0 32rpx;
}
.tp-card {
  width: 100%; max-width: 660rpx; background-color: var(--bg, #FDF9F0);
  border: 3rpx solid var(--line, #C9B79A); border-radius: 30rpx 14rpx 28rpx 16rpx / 16rpx 28rpx 14rpx 30rpx;
  padding: 28rpx 24rpx 24rpx;
  box-shadow: 0 16rpx 40rpx rgba(92, 64, 51, 0.18);
}
.tp-title { text-align: center; font-size: 28rpx; color: var(--primary, #9A6B45); }
.tp-preview { text-align: center; font-size: 62rpx; color: var(--ink, #6B4F3F); line-height: 1.2; margin: 6rpx 0 10rpx; }
.tp-label { display: block; font-size: 21rpx; color: var(--ink-soft, #B79A72); margin: 10rpx 0 6rpx; }
.tp-row { white-space: nowrap; width: 100%; }
.tp-chip {
  display: inline-block; width: 84rpx; text-align: center;
  margin-right: 10rpx; padding: 12rpx 0; font-size: 27rpx;
  color: var(--primary, #9A6B45); border: 3rpx solid var(--line-soft, #E6D6BA); border-radius: 16rpx;
  background-color: var(--card, #FFF7DE);
}
.tp-chip.on { background-color: var(--primary, #9A6B45); border-color: var(--primary, #9A6B45); color: var(--bg, #FDF9F0); }
.tp-fine { display: flex; align-items: center; justify-content: center; margin-top: 16rpx; }
.tp-fine .mini { font-size: 24rpx; padding: 8rpx 24rpx; }
.tp-now { font-size: 30rpx; color: var(--ink, #6B4F3F); margin: 0 24rpx; min-width: 120rpx; text-align: center; }
.tp-ops { display: flex; margin-top: 20rpx; }
.half { flex: 1; margin: 0 8rpx; }
</style>
