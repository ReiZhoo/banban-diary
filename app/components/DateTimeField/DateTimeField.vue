<template>
  <view class="dt-field">
    <picker mode="date" :value="dateStr" @change="onDate">
      <view class="dt-chip">{{ dateStr || '选择日期' }}</view>
    </picker>
    <picker v-if="!dateOnly" mode="time" :value="timeStr" @change="onTime">
      <view class="dt-chip time">{{ timeStr || '时间' }}</view>
    </picker>
  </view>
</template>

<script>
import { composeISO, toDate, fmtDate, fmtTime } from '@/common/date.js'

export default {
  name: 'DateTimeField',
  props: {
    value: { type: String, default: '' },
    dateOnly: { type: Boolean, default: false }
  },
  computed: {
    dateStr() {
      if (!this.value) return ''
      return fmtDate(toDate(this.value))
    },
    timeStr() {
      if (!this.value) return ''
      return fmtTime(toDate(this.value))
    }
  },
  methods: {
    onDate(e) {
      const date = e.detail.value
      if (this.dateOnly) {
        this.$emit('input', date)
        return
      }
      const time = this.timeStr || '00:00'
      this.$emit('input', composeISO(date, time))
    },
    onTime(e) {
      const time = e.detail.value
      const date = this.dateStr || fmtDate(new Date())
      this.$emit('input', composeISO(date, time))
    }
  }
}
</script>

<style>
.dt-field { display: flex; align-items: center; }
.dt-chip {
  background-color: #FFF7DE; border: 3rpx solid #D2BC96;
  border-radius: 20rpx 8rpx 18rpx 10rpx / 10rpx 18rpx 8rpx 20rpx;
  padding: 10rpx 20rpx; font-size: 27rpx; color: #6B4F3F; margin-right: 14rpx;
}
.dt-chip.time { color: #9A6B45; }
</style>
