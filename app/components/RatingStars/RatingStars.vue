<template>
  <view class="stars">
    <view class="star-box" v-for="n in 5" :key="n">
      <text class="star-bg">★</text>
      <view class="star-fill" :style="{ width: fillOf(n) + '%' }">
        <text class="star-on">★</text>
      </view>
      <view v-if="!readonly" class="tap left" @click.stop="set(n - 0.5)"></view>
      <view v-if="!readonly" class="tap right" @click.stop="set(n)"></view>
    </view>
    <text v-if="showValue" class="num">{{ display }}</text>
  </view>
</template>

<script>
export default {
  name: 'RatingStars',
  props: {
    value: { type: Number, default: 0 },
    readonly: { type: Boolean, default: false },
    showValue: { type: Boolean, default: false },
    size: { type: Number, default: 40 }
  },
  computed: {
    display() {
      const v = Number(this.value) || 0
      return v ? v.toFixed(1) : ''
    }
  },
  methods: {
    fillOf(n) {
      const v = Number(this.value) || 0
      const f = Math.max(0, Math.min(1, v - (n - 1)))
      return Math.round(f * 100)
    },
    set(v) {
      if (this.readonly) return
      this.$emit('input', v)
      this.$emit('change', v)
    }
  }
}
</script>

<style>
.stars { display: flex; align-items: center; }
.star-box { position: relative; width: 44rpx; height: 48rpx; margin-right: 4rpx; }
.star-bg {
  position: absolute; left: 0; top: 0; font-size: 40rpx; color: #E7D8BF;
  width: 44rpx; text-align: center;
}
.star-fill {
  position: absolute; left: 0; top: 0; height: 48rpx; overflow: hidden; white-space: nowrap;
}
.star-on { font-size: 40rpx; color: var(--accent, #E09A66); width: 44rpx; text-align: center; display: block; }
.tap { position: absolute; top: 0; bottom: 0; width: 50%; z-index: 2; }
.tap.left { left: 0; }
.tap.right { right: 0; }
.num { margin-left: 12rpx; color: var(--primary, #9A6B45); font-size: 28rpx; }
</style>
