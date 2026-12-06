<template>
  <view class="cal">
    <view class="cal-head">
      <view class="nav-btn" @click="$emit('prev')">‹</view>
      <text class="ym">{{ year }}年{{ month + 1 }}月</text>
      <view class="nav-btn" @click="$emit('next')">›</view>
    </view>
    <view class="grid">
      <text class="dow" v-for="d in dows" :key="'w' + d">{{ d }}</text>
      <view
        class="cell"
        v-for="(c, i) in cells"
        :key="'c' + i"
        :class="{ selected: c.date === selected }"
        @click="onTap(c)"
      >
        <template v-if="c.day">
          <view class="ring" v-if="hasMark(c.date)" :class="stateOf(c.date)">
            <text class="daynum today" :class="{ today: c.isToday }">{{ c.day }}</text>
            <view class="dots">
              <view class="dot" v-for="(col, j) in colorsOf(c.date)" :key="'d' + j" :style="{ background: col }"></view>
            </view>
          </view>
          <text v-else class="daynum plain" :class="{ today: c.isToday }">{{ c.day }}</text>
        </template>
      </view>
    </view>
  </view>
</template>

<script>
import { monthCells } from '@/common/date.js'

export default {
  name: 'MonthCalendar',
  props: {
    year: { type: Number, default: 2026 },
    month: { type: Number, default: 0 },
    marks: { type: Object, default: function () { return {} } },
    selected: { type: String, default: '' }
  },
  data() {
    return { dows: ['一', '二', '三', '四', '五', '六', '日'] }
  },
  computed: {
    cells() {
      const all = monthCells(this.year, this.month)
      const cells = all.slice()
      while (cells.length % 7 !== 0) cells.push({ day: 0, date: '', isToday: false })
      return cells
    }
  },
  methods: {
    hasMark(date) { return !!(this.marks && this.marks[date]) },
    stateOf(date) {
      const m = this.marks && this.marks[date]
      if (!m || !m.state) return ''
      return 'ring-' + m.state
    },
    colorsOf(date) {
      const m = this.marks && this.marks[date]
      return m && m.colors && m.colors.length ? m.colors.slice(0, 3) : ['#9A6B45']
    },
    onTap(c) {
      if (!c.day) return
      this.$emit('select', c.date)
    }
  }
}
</script>

<style>
.cal-head { display: flex; align-items: center; justify-content: center; }
.nav-btn {
  width: 64rpx; height: 64rpx; line-height: 60rpx; text-align: center;
  border: 3rpx solid var(--muted, #D2BC96); border-radius: 40% 60% 55% 45% / 50% 45% 60% 50%;
  color: var(--primary, #9A6B45); font-size: 36rpx; margin: 0 30rpx;
}
.ym { font-size: 40rpx; min-width: 220rpx; text-align: center; }
.grid { display: flex; flex-wrap: wrap; margin-top: 16rpx; }
.dow { width: 14.28%; text-align: center; color: var(--muted, #D2BC96); font-size: 26rpx; padding: 12rpx 0; }
.cell { width: 14.28%; height: 84rpx; display: flex; align-items: center; justify-content: center; }
.ring {
  position: relative; width: 76rpx; height: 76rpx;
  border: 4rpx solid var(--primary, #9A6B45);
  border-radius: 50% 45% 52% 48% / 48% 52% 45% 55%;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
}
.ring-walked { border-color: var(--green, #A5B494); background-color: rgba(165, 180, 148, 0.16); }
.ring-missed { border-color: var(--muted, #C4B8A8); border-style: dashed; background-color: rgba(196, 184, 168, 0.12); }
.ring-missed .daynum { color: #B3A595; }
.daynum { font-size: 30rpx; }
.daynum.today { color: var(--accent, #E09A66); }
.cell.selected .daynum { background-color: var(--primary, #9A6B45); color: #fff; border-radius: 50%; width: 52rpx; height: 52rpx; line-height: 52rpx; text-align: center; }
.cell.selected .ring { border-color: var(--primary, #9A6B45); }
.dots { display: flex; }
.dot { width: 10rpx; height: 10rpx; border-radius: 50%; margin: 0 3rpx; margin-top: 4rpx; }
</style>
