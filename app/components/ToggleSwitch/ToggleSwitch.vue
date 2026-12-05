<template>
  <view class="ts" :class="{ on: !!value }" @click="toggle">
    <view class="ts-knob"></view>
  </view>
</template>

<script>
// 主题化的开关（原生 switch 在米色底上几乎看不见）
export default {
  name: 'ToggleSwitch',
  props: {
    value: { type: Boolean, default: false }
  },
  methods: {
    toggle() { this.$emit('input', !this.value) }
  }
}
</script>

<style>
.ts {
  position: relative; width: 96rpx; height: 52rpx; border-radius: 28rpx;
  border: 3rpx solid var(--line, #C9B79A); background-color: var(--bg-soft, #F3E8D2);
  transition: background-color 0.18s, border-color 0.18s;
  flex-shrink: 0;
}
.ts.on { background-color: var(--green, #A5B494); border-color: var(--green, #8FA07F); }
.ts-knob {
  position: absolute; top: 4rpx; left: 4rpx; width: 38rpx; height: 38rpx;
  border-radius: 50%; background-color: var(--card-soft, #FFFDF4); border: 2rpx solid var(--line, #C9B79A);
  transition: left 0.18s ease;
}
.ts.on .ts-knob { left: 50rpx; border-color: var(--green, #8FA07F); }
</style>
