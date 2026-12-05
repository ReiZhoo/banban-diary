<template>
  <view class="icon-btn" :class="'icon-' + type" @click="$emit('select')">
    <view v-if="type === 'search'" class="ic-search">
      <view class="ic-glass"></view>
      <view class="ic-handle"></view>
    </view>
    <view v-else class="ic-more">
      <view class="ic-dot"></view>
      <view class="ic-dot"></view>
      <view class="ic-dot"></view>
    </view>
  </view>
</template>

<script>
// 顶栏图标按钮：放大镜（搜索）/ 三个点（设置），纯 CSS 画，避免字体图标依赖
export default {
  name: 'IconBtn',
  props: {
    type: { type: String, default: 'search' }
  }
}
</script>

<style>
.icon-btn {
  width: 64rpx; height: 64rpx; display: flex; align-items: center; justify-content: center;
  border-radius: 50%; flex-shrink: 0;
}
.ic-search { position: relative; width: 44rpx; height: 44rpx; }
.ic-glass {
  position: absolute; left: 3rpx; top: 3rpx; width: 28rpx; height: 28rpx;
  border: 4rpx solid var(--primary, #9A6B45); border-radius: 50%;
  background-color: rgba(255, 247, 222, 0.6);
}
.ic-handle {
  position: absolute; right: 5rpx; bottom: 5rpx; width: 18rpx; height: 4rpx;
  background-color: var(--primary, #9A6B45); border-radius: 3rpx;
  transform: rotate(45deg); transform-origin: right center;
}
.ic-more { display: flex; align-items: center; }
.ic-dot {
  width: 11rpx; height: 11rpx; border-radius: 50%; background-color: var(--primary, #9A6B45);
  margin: 0 3rpx;
}
</style>
