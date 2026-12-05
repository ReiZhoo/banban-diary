<template>
  <view class="note-row" :class="{ done: !!d.done }" @click="$emit('open', record)">
    <view class="note-check" :class="{ checked: !!d.done }" @click.stop="$emit('toggle', record)">
      <text v-if="d.done" class="check-mark">✓</text>
    </view>
    <text class="note-title">{{ d.title }}</text>
    <text v-if="d.due_at" class="note-due">{{ shortDayText(d.due_at) }}</text>
  </view>
</template>

<script>
import cardMixin from '@/common/card-mixin.js'

export default {
  name: 'NoteListCard',
  mixins: [cardMixin]
}
</script>

<style>
.note-row {
  display: flex; align-items: center; padding: 18rpx 20rpx;
  background-color: var(--card-soft, #FFFDF4); border-bottom: 2rpx dashed var(--line-soft, #EFE2CA);
}
.note-row.done { opacity: 0.45; }
.note-check {
  width: 40rpx; height: 40rpx; border: 3rpx solid var(--danger, #C0654A); border-radius: 12rpx 6rpx 10rpx 5rpx;
  margin-right: 18rpx; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.note-check.checked { background-color: var(--danger, #C0654A); }
.check-mark { color: var(--card, #FFF7DE); font-size: 26rpx; }
.note-title { flex: 1; font-size: 30rpx; color: var(--ink, #6B4F3F); }
.note-due { font-size: 22rpx; color: var(--danger, #C0654A); margin-left: 12rpx; }
</style>
