<template>
  <view class="icon-btn" @click="$emit('select')">
    <view v-if="type === 'search'" class="ic ic-search">
      <view class="ic-glass"></view>
      <view class="ic-handle"></view>
    </view>
    <view v-else-if="type === 'more'" class="ic ic-more">
      <view class="ic-dot"></view>
      <view class="ic-dot"></view>
      <view class="ic-dot"></view>
    </view>
    <text v-else class="ic-back">‹</text>
  </view>
</template>

<script>
// 顶栏图标：手绘放大镜 / 三个点 / 返回
export default {
  name: 'IconBtn',
  props: {
    type: { type: String, default: 'search' }
  }
}
</script>

<style>
.icon-btn {
  width: 76rpx; height: 64rpx; display: flex; align-items: center; justify-content: center;
  flex-shrink: 0; position: relative;
}
.ic { position: relative; display: flex; align-items: center; justify-content: center; }
.ic-search { width: 56rpx; height: 56rpx; }
.ic-glass {
  width: 30rpx; height: 30rpx; border: 4rpx solid var(--nav-ink, #FFF7DE);
  border-radius: 50%; margin: -6rpx 6rpx 0 0;
}
.ic-handle {
  position: absolute; right: 6rpx; bottom: 8rpx; width: 20rpx; height: 4rpx;
  background-color: var(--nav-ink, #FFF7DE); border-radius: 3rpx;
  transform: rotate(45deg);
}
.ic-more { width: 50rpx; height: 56rpx; }
.ic-dot {
  width: 10rpx; height: 10rpx; border-radius: 50%;
  background-color: var(--nav-ink, #FFF7DE); margin: 0 4rpx;
}
.ic-back { font-size: 52rpx; line-height: 1; color: var(--nav-ink, #FFF7DE); margin-top: -6rpx; }
</style>
