<template>
  <view class="dt-field">
    <view class="dt-chip" @click="openDate">{{ dateStr || '选择日期' }}</view>
    <view v-if="!dateOnly" class="dt-chip time" @click="openTime">{{ timeStr || '时间' }}</view>

    <view v-if="dateOpen" class="dt-mask" @click="dateOpen = false">
      <view class="dt-card" @click.stop="noop">
        <view class="dt-title">选择日期</view>
        <month-calendar
          :year="calYear"
          :month="calMonth"
          :marks="emptyMarks"
          :selected="draftDate"
          @prev="shift(-1)"
          @next="shift(1)"
          @select="pickDate"
        />
        <view class="dt-selected">已选：{{ draftDate || '还没点日期' }}</view>
        <view class="dt-ops">
          <view class="btn-hand half" @click="dateOpen = false">取消</view>
          <view class="btn-hand btn-hand-primary half" @click="confirmDate">确定</view>
        </view>
      </view>
    </view>

    <time-picker
      :visible="timeOpen"
      :value="timeStr || '12:00'"
      @cancel="timeOpen = false"
      @confirm="onTimePicked"
    ></time-picker>
  </view>
</template>

<script>
import { composeISO, toDate, fmtDate, fmtTime, shiftMonth, todayStr } from '@/common/date.js'

import MonthCalendar from '@/components/MonthCalendar/MonthCalendar.vue'
import TimePicker from '@/components/TimePicker/TimePicker.vue'

export default {
  name: 'DateTimeField',
  components: { MonthCalendar, TimePicker },
  props: {
    value: { type: String, default: '' },
    dateOnly: { type: Boolean, default: false }
  },
  data() {
    const now = new Date()
    return {
      dateOpen: false,
      timeOpen: false,
      draftDate: '',
      calYear: now.getFullYear(),
      calMonth: now.getMonth(),
      emptyMarks: {}
    }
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
    noop() {},
    openDate() {
      const base = this.value ? toDate(this.value) : new Date()
      this.calYear = base.getFullYear()
      this.calMonth = base.getMonth()
      this.draftDate = this.dateStr || ''
      this.dateOpen = true
    },
    shift(delta) {
      const m = shiftMonth(this.calYear, this.calMonth, delta)
      this.calYear = m.year
      this.calMonth = m.month
    },
    pickDate(date) {
      this.draftDate = date
    },
    confirmDate() {
      if (!this.draftDate) return
      this.dateOpen = false
      if (this.dateOnly) {
        this.$emit('input', this.draftDate)
        return
      }
      this.$emit('input', composeISO(this.draftDate, this.timeStr || '00:00'))
    },
    openTime() {
      this.timeOpen = true
    },
    onTimePicked(time) {
      this.timeOpen = false
      const date = this.dateStr || todayStr()
      this.$emit('input', composeISO(date, time))
    }
  }
}
</script>

<style>
.dt-field { display: flex; align-items: center; flex-wrap: wrap; }
.dt-chip {
  background-color: var(--card, #FFF7DE); border: 3rpx solid var(--muted, #D2BC96);
  border-radius: 20rpx 8rpx 18rpx 10rpx / 10rpx 18rpx 8rpx 20rpx;
  padding: 14rpx 22rpx; font-size: 27rpx; color: var(--ink, #6B4F3F); margin-right: 14rpx;
  min-height: 76rpx; display: flex; align-items: center;
}
.dt-chip.time { color: var(--primary, #9A6B45); }
.dt-mask {
  position: fixed; left: 0; top: 0; right: 0; bottom: 0; z-index: 935;
  background-color: rgba(60, 40, 30, 0.4);
  display: flex; align-items: center; justify-content: center; padding: 0 30rpx;
}
.dt-card {
  width: 100%; max-width: 680rpx; background-color: var(--bg, #FDF9F0);
  border: 3rpx solid var(--line, #C9B79A); border-radius: 30rpx 14rpx 28rpx 16rpx / 16rpx 28rpx 14rpx 30rpx;
  padding: 28rpx 24rpx 22rpx;
  box-shadow: 0 16rpx 40rpx rgba(92, 64, 51, 0.18);
}
.dt-title { text-align: center; font-size: 28rpx; color: var(--primary, #9A6B45); margin-bottom: 8rpx; }
.dt-selected { text-align: center; font-size: 23rpx; color: var(--ink-soft, #B79A72); margin-top: 8rpx; }
.dt-ops { display: flex; margin-top: 18rpx; }
.half { flex: 1; margin: 0 8rpx; }
</style>
