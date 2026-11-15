<template>
  <view class="page-root">
  <view class="paper-lines"></view>
  <view class="wrap screen">
    <view class="doodle doodle-star">✦</view>
    <view class="day-title">{{ title }}</view>
    <view v-if="!list.length" class="empty">
      <text class="empty-face">▤</text>
      <text class="muted">今天还没写点什么～</text>
    </view>
    <view class="paper-card" v-for="(e, i) in list" :key="e.createdAt" @click="edit(e)">
      <view class="tape" :class="{ 'tape-green': i % 2 === 1 }"></view>
      <view class="meta">
        <text class="time">{{ e.time }}</text>
        <view style="flex: 1;"></view>
        <text v-if="e.weather" class="tag">{{ weatherLabel(e.weather) }}</text>
        <text v-if="e.mood" class="tag" :style="{ color: moodColor(e.mood), borderColor: moodColor(e.mood) }">
          {{ moodLabel(e.mood) }}
        </text>
      </view>
      <text class="body" v-if="e.text">{{ e.text }}</text>
      <view class="thumbs" v-if="e.images && e.images.length">
        <image class="thumb" v-for="(p, i) in e.images" :key="i" :src="thumb(p)" mode="aspectFill"></image>
      </view>
    </view>
    <view class="fab" @click="addNew">＋</view>
  </view>
  </view>
</template>

<script>
import { loadEntries, resolvePath } from '@/common/store.js'

const MOODS = { happy: '开心', calm: '平静', sad: '难过', angry: '生气', tired: '疲惫' };
const MOOD_COLORS = { happy: '#E09A66', calm: '#A5B494', sad: '#8FA7C2', angry: '#C0654A', tired: '#C0A87E' };
const WEATHERS = { sunny: '晴', cloudy: '多云', overcast: '阴', rainy: '雨', snowy: '雪', foggy: '雾' };
const DOWS = ['日', '一', '二', '三', '四', '五', '六'];

export default {
  data() {
    return { date: '', title: '', list: [], pathMap: {} };
  },
  onLoad(query) {
    this.date = query.date;
  },
  onShow() {
    this.render();
  },
  methods: {
    moodLabel(m) { return MOODS[m] || ''; },
    moodColor(m) { return MOOD_COLORS[m] || '#9A6B45'; },
    weatherLabel(w) { return WEATHERS[w] || ''; },
    thumb(rel) {
      if (!this.pathMap[rel]) {
        this.pathMap[rel] = resolvePath(rel);
        this.$forceUpdate();
        return '';
      }
      return this.pathMap[rel];
    },
    addNew() { uni.navigateTo({ url: '/pages/edit/edit?date=' + this.date }); },
    edit(e) { uni.navigateTo({ url: '/pages/edit/edit?date=' + this.date + '&createdAt=' + encodeURIComponent(e.createdAt) }); },
    render() {
      const [y, m, d] = this.date.split('-');
      const week = DOWS[new Date(+y, +m - 1, +d).getDay()];
      this.title = (+m) + '月' + (+d) + '日 星期' + week;
      loadEntries().then((entries) => {
        this.list = entries
          .filter((e) => e.date === this.date)
          .sort((a, b) => (b.time || '').localeCompare(a.time || ''));
      });
    }
  }
}
</script>

<style>
.wrap { padding: 20rpx 24rpx 160rpx; }
.day-title { text-align: center; color: #D2BC96; font-size: 30rpx; padding: 8rpx 0; }
.empty { display: flex; flex-direction: column; align-items: center; padding: 140rpx 0; }
.empty-face { font-size: 120rpx; color: #D2BC96; margin-bottom: 20rpx; }
.meta { display: flex; align-items: center; }
.time { color: #9A6B45; font-size: 28rpx; }
.tag {
  margin-left: 14rpx; font-size: 24rpx; color: #9A6B45;
  border: 2rpx solid #D2BC96; border-radius: 20rpx 8rpx 18rpx 10rpx / 10rpx 18rpx 8rpx 20rpx;
  padding: 2rpx 14rpx;
}
.body { display: block; margin-top: 12rpx; font-size: 32rpx; line-height: 1.6; }
.thumbs { display: flex; flex-wrap: wrap; margin-top: 16rpx; }
.thumb { width: 140rpx; height: 140rpx; border-radius: 14rpx; border: 2rpx solid #D2BC96; margin: 0 12rpx 12rpx 0; }
.fab {
  position: fixed; right: 40rpx; bottom: 60rpx;
  width: 110rpx; height: 110rpx; line-height: 100rpx; text-align: center;
  background-color: #9A6B45; color: #FDF9F0; font-size: 56rpx;
  border-radius: 45% 55% 48% 52% / 52% 48% 55% 45%;
  box-shadow: 0 6rpx 20rpx rgba(92, 64, 51, 0.3);
}
</style>
