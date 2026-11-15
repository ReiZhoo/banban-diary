<template>
  <view class="page-root">
  <view class="paper-lines"></view>
  <view class="wrap screen">
    <view class="doodle doodle-star">✦</view>
    <view class="doodle doodle-spiral">◎</view>
    <view class="doodle doodle-heart">♡</view>
    <view class="doodle doodle-flower">✿</view>
    <view class="topbar">
      <text class="app-title">我的日记本</text>
      <view style="flex: 1;"></view>
      <view class="top-btn" @click="goSearch">搜</view>
      <view class="top-btn" @click="goSettings">设</view>
    </view>
    <view class="cal-head">
      <view class="nav-btn" @click="prevMonth">‹</view>
      <text class="ym">{{ year }}年{{ month + 1 }}月</text>
      <view class="nav-btn" @click="nextMonth">›</view>
    </view>

    <view class="grid">
      <text class="dow" v-for="d in dows" :key="'w' + d">{{ d }}</text>
      <view class="cell" v-for="(c, i) in cells" :key="'c' + i" @click="openDay(c)">
        <template v-if="c.day">
          <view class="ring" v-if="c.has">
            <text class="daynum" :class="{ today: c.isToday }">{{ c.day }}</text>
            <view class="dots">
              <view v-for="(col, j) in c.colors" :key="'d' + j" class="dot" :style="{ background: col }"></view>
            </view>
          </view>
          <text v-else class="daynum plain" :class="{ today: c.isToday }">{{ c.day }}</text>
        </template>
      </view>
    </view>

    <view class="btn-hand today-btn" @click="backToday">回到今天</view>
    <view class="fab" @click="newToday">＋</view>
  </view>
  </view>
</template>

<script>
import { loadEntries } from '@/common/store.js'

const MOOD_COLORS = { happy: '#E09A66', calm: '#A5B494', sad: '#8FA7C2', angry: '#C0654A', tired: '#C0A87E' };
const DOWS = ['一', '二', '三', '四', '五', '六', '日'];

function pad(n) { return n < 10 ? '0' + n : '' + n; }
function fmt(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

export default {
  data() {
    const n = new Date();
    return { dows: DOWS, year: n.getFullYear(), month: n.getMonth(), cells: [] };
  },
  onShow() {
    this.render();
  },
  methods: {
    prevMonth() { this.month--; if (this.month < 0) { this.month = 11; this.year--; } this.render(); },
    nextMonth() { this.month++; if (this.month > 11) { this.month = 0; this.year++; } this.render(); },
    backToday() { const n = new Date(); this.year = n.getFullYear(); this.month = n.getMonth(); this.render(); },
    newToday() { uni.navigateTo({ url: '/pages/edit/edit?date=' + fmt(new Date()) }); },
    openDay(c) {
      if (!c.day) return;
      uni.navigateTo({ url: '/pages/day/day?date=' + c.date });
    },
    goSearch() { uni.navigateTo({ url: '/pages/search/search' }); },
    goSettings() { uni.navigateTo({ url: '/pages/settings/settings' }); },
    render() {
      loadEntries().then((entries) => {
        const marks = {};
        entries.forEach((e) => {
          if (!marks[e.date]) marks[e.date] = { colors: [] };
          if (e.mood && MOOD_COLORS[e.mood] && marks[e.date].colors.indexOf(MOOD_COLORS[e.mood]) < 0) {
            marks[e.date].colors.push(MOOD_COLORS[e.mood]);
          }
        });
        const first = new Date(this.year, this.month, 1);
      const lead = (first.getDay() + 6) % 7; // 周一开头
      const days = new Date(this.year, this.month + 1, 0).getDate();
      const today = fmt(new Date());
      const cells = [];
      for (let i = 0; i < lead; i++) cells.push({ day: 0 });
      for (let d = 1; d <= days; d++) {
        const dateStr = this.year + '-' + pad(this.month + 1) + '-' + pad(d);
        const m = marks[dateStr];
        cells.push({
          day: d, date: dateStr,
          has: !!m, colors: m ? m.colors.slice(0, 3) : [],
          isToday: dateStr === today
        });
      }
        this.cells = cells;
      });
    }
  }
}
</script>

<style>
.wrap { padding: 20rpx 24rpx 160rpx; }
.topbar { display: flex; align-items: center; margin-bottom: 12rpx; }
.app-title { font-size: 40rpx; color: #6B4F3F; }
.top-btn {
  width: 58rpx; height: 58rpx; line-height: 54rpx; text-align: center;
  border: 3rpx solid #D2BC96; color: #9A6B45; font-size: 26rpx;
  border-radius: 40% 60% 55% 45% / 50% 45% 60% 50%; margin-left: 14rpx;
}
.cal-head { display: flex; align-items: center; justify-content: center; }
.nav-btn {
  width: 64rpx; height: 64rpx; line-height: 60rpx; text-align: center;
  border: 3rpx solid #D2BC96; border-radius: 40% 60% 55% 45% / 50% 45% 60% 50%;
  color: #9A6B45; font-size: 36rpx; margin: 0 30rpx;
}
.ym { font-size: 40rpx; min-width: 220rpx; text-align: center; }
.grid { display: flex; flex-wrap: wrap; margin-top: 16rpx; }
.dow { width: 14.28%; text-align: center; color: #D2BC96; font-size: 26rpx; padding: 12rpx 0; }
.cell { width: 14.28%; height: 96rpx; display: flex; align-items: center; justify-content: center; }
.ring {
  position: relative; width: 84rpx; height: 84rpx;
  border: 4rpx solid #9A6B45;
  border-radius: 50% 45% 52% 48% / 48% 52% 45% 55%;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
}
.daynum { font-size: 32rpx; }
.daynum.plain.today, .daynum.today { color: #E09A66; }
.dots { display: flex; }
.dot { width: 10rpx; height: 10rpx; border-radius: 50%; margin: 0 3rpx; margin-top: 4rpx; }
.today-btn { width: 260rpx; margin: 30rpx auto 0; }
.fab {
  position: fixed; right: 40rpx; bottom: 60rpx;
  width: 110rpx; height: 110rpx; line-height: 100rpx; text-align: center;
  background-color: #9A6B45; color: #FDF9F0; font-size: 56rpx;
  border-radius: 45% 55% 48% 52% / 52% 48% 55% 45%;
  box-shadow: 0 6rpx 20rpx rgba(92, 64, 51, 0.3);
}
</style>
