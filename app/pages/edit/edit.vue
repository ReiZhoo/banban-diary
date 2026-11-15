<template>
  <view class="page-root">
  <view class="paper-lines"></view>
  <view class="wrap screen">
    <view class="chip" @click="pickTime">{{ dateCN }} {{ time }}</view>

    <textarea class="paper-card input-area" v-model="text" placeholder="今天发生了什么…" :maxlength="-1"></textarea>

    <view class="thumbs" v-if="images.length">
      <view class="thumb-box" v-for="(p, i) in images" :key="i">
        <image class="thumb" :src="thumbOf(p)" mode="aspectFill" @click="removeImage(i)"></image>
      </view>
    </view>

    <view class="row">
      <view class="btn-hand half" @click="chooseCamera">拍照</view>
      <view class="btn-hand half" @click="chooseAlbum">相册</view>
    </view>

    <view class="squiggle">∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿∿</view>
    <view class="muted section">心情（再点一下取消）</view>
    <view class="row wrap-row">
      <view v-for="m in moodList" :key="m.key" class="pick" :class="{ on: mood === m.key }" @click="toggleMood(m.key)">
        <text class="pick-face" :style="{ color: m.color }">{{ m.face }}</text>
        <text class="pick-label">{{ m.label }}</text>
      </view>
    </view>

    <view class="muted section">天气</view>
    <view class="row wrap-row">
      <view v-for="w in weatherList" :key="w.key" class="pick" :class="{ on: weather === w.key }" @click="toggleWeather(w.key)">
        <text class="pick-face">{{ w.face }}</text>
        <text class="pick-label">{{ w.label }}</text>
      </view>
    </view>

    <view class="row" style="margin-top: 40rpx;">
      <view class="btn-hand btn-hand-danger half" v-if="editing" @click="remove">删掉</view>
      <view class="btn-hand btn-hand-primary half grow" @click="save">保存</view>
    </view>
  </view>
  </view>
</template>

<script>
import { loadEntries, saveEntries, saveImage, resolvePath } from '@/common/store.js'

const MOODS = [
  { key: 'happy', label: '开心', face: '☺', color: '#E09A66' },
  { key: 'calm', label: '平静', face: '☰', color: '#A5B494' },
  { key: 'sad', label: '难过', face: '☹', color: '#8FA7C2' },
  { key: 'angry', label: '生气', face: '✖', color: '#C0654A' },
  { key: 'tired', label: '疲惫', face: '～', color: '#C0A87E' }
];
const WEATHERS = [
  { key: 'sunny', label: '晴', face: '☀' },
  { key: 'cloudy', label: '多云', face: '☁' },
  { key: 'overcast', label: '阴', face: '☁' },
  { key: 'rainy', label: '雨', face: '☂' },
  { key: 'snowy', label: '雪', face: '❄' },
  { key: 'foggy', label: '雾', face: '≡' }
];

function pad(n) { return n < 10 ? '0' + n : '' + n; }

export default {
  data() {
    return {
      date: '', time: '12:00', text: '', images: [],
      mood: '', weather: '', editing: false, targetCreatedAt: '',
      moodList: MOODS, weatherList: WEATHERS, pathMap: {}
    };
  },
  computed: {
    dateCN() {
      const parts = this.date.split('-');
      if (parts.length !== 3) return this.date;
      return (+parts[1]) + '月' + (+parts[2]) + '日';
    }
  },
  onLoad(query) {
    this.date = query.date || this.today();
    this.time = this.nowHHMM();
    if (query.createdAt) this.targetCreatedAt = decodeURIComponent(query.createdAt);
  },
  onShow() {
    if (this.targetCreatedAt) {
      loadEntries().then((entries) => {
        const e = entries.find((x) => x.createdAt === this.targetCreatedAt);
        if (!e) return;
        this.editing = true;
        this.text = e.text || '';
        this.images = e.images || [];
        this.mood = e.mood || '';
        this.weather = e.weather || '';
        this.time = e.time || this.time;
        uni.setNavigationBarTitle({ title: '编辑日记' });
      });
    }
  },
  methods: {
    today() {
      const n = new Date();
      return n.getFullYear() + '-' + pad(n.getMonth() + 1) + '-' + pad(n.getDate());
    },
    nowHHMM() {
      const n = new Date();
      return pad(n.getHours()) + ':' + pad(n.getMinutes());
    },
    pickTime() {
      // eslint-disable-next-line
      const that = this;
      const pages = getCurrentPages();
      // uni-app 无内置时间选择，用 plus 原生时间选择器（App 端可用）
      if (typeof plus !== 'undefined' && plus.nativeUI && plus.nativeUI.pickTime) {
        const d = new Date();
        const t = this.time.split(':');
        d.setHours(+t[0], +t[1]);
        plus.nativeUI.pickTime((e) => {
          if (e.date) that.time = pad(e.date.getHours()) + ':' + pad(e.date.getMinutes());
        }, (err) => {}, { time: { hour: d.getHours(), minute: d.getMinutes() }, title: '选择时间' });
      }
    },
    toggleMood(k) { this.mood = this.mood === k ? '' : k; },
    toggleWeather(k) { this.weather = this.weather === k ? '' : k; },
    chooseCamera() {
      // eslint-disable-next-line
      const that = this;
      uni.chooseImage({
        count: 1, sourceType: ['camera'], sizeType: ['compressed'],
        success(res) { that.importImages(res.tempFilePaths); }
      });
    },
    chooseAlbum() {
      // eslint-disable-next-line
      const that = this;
      uni.chooseImage({
        count: 9, sourceType: ['album'], sizeType: ['compressed'],
        success(res) { that.importImages(res.tempFilePaths); }
      });
    },
    importImages(tempPaths) {
      let chain = Promise.resolve();
      // eslint-disable-next-line
      const that = this;
      tempPaths.forEach((p) => {
        chain = chain.then(() => saveImage(p).then((rel) => { that.images.push(rel); }));
      });
    },
    thumbOf(rel) {
      if (!this.pathMap[rel]) {
        this.pathMap[rel] = resolvePath(rel);
        this.$forceUpdate();
        return '';
      }
      return this.pathMap[rel];
    },
    removeImage(i) {
      // eslint-disable-next-line
      const that = this;
      uni.showModal({
        title: '删掉这张图片吗？',
        confirmText: '删掉', cancelText: '再想想', confirmColor: '#C0654A',
        success(res) { if (res.confirm) that.images.splice(i, 1); }
      });
    },
    remove() {
      // eslint-disable-next-line
      const that = this;
      uni.showModal({
        title: '删掉这条日记吗？删了就找不回来啦',
        confirmText: '删掉', cancelText: '再想想', confirmColor: '#C0654A',
        success(res) {
          if (!res.confirm) return;
          loadEntries().then((entries) => {
            const next = entries.filter((x) => x.createdAt !== that.targetCreatedAt);
            saveEntries(next).then(() => {
              uni.showToast({ title: '已删除', icon: 'none' });
              uni.navigateBack();
            });
          });
        }
      });
    },
    save() {
      // eslint-disable-next-line
      const that = this;
      if (!this.text.trim() && !this.images.length) {
        uni.showToast({ title: '写点什么或加张图片再保存吧', icon: 'none' });
        return;
      }
      loadEntries().then((entries) => {
        let next;
        if (that.editing) {
          next = entries.map((x) => x.createdAt === that.targetCreatedAt
            ? { ...x, date: that.date, time: that.time, text: that.text, images: that.images, mood: that.mood, weather: that.weather }
            : x);
        } else {
          next = entries.concat([{
            date: that.date, time: that.time, text: that.text,
            images: that.images, mood: that.mood, weather: that.weather,
            createdAt: new Date().toISOString()
          }]);
        }
        saveEntries(next).then(() => {
          uni.showToast({ title: that.editing ? '已保存' : '记好啦', icon: 'none' });
          setTimeout(() => uni.navigateBack(), 400);
        });
      });
    }
  }
}
</script>

<style>
.wrap { padding: 20rpx 24rpx 60rpx; }
.chip {
  display: inline-block; background-color: #FFF7DE; border: 3rpx solid #D2BC96;
  border-radius: 30rpx 10rpx 28rpx 12rpx / 12rpx 28rpx 10rpx 30rpx;
  padding: 10rpx 26rpx; color: #6B4F3F; font-size: 28rpx; margin-bottom: 32rpx;
}
/* 关键修复：textarea 是原生组件，width:100% + padding 会溢出手机屏幕 */
.input-area {
  width: 100%; max-width: 100%; box-sizing: border-box;
  display: block; margin: 0; padding: 24rpx;
  min-height: 300rpx; font-size: 32rpx; line-height: 1.7;
  font-family: 'KuaiLe', 'KaiTi', serif;
}
.squiggle { text-align: center; color: #D2BC96; font-size: 34rpx; margin-top: 36rpx; letter-spacing: 6rpx; }
.row { display: flex; margin-top: 20rpx; }
.half { flex: 1; margin: 0 10rpx; }
.grow { flex: 2; }
.wrap-row { flex-wrap: wrap; }
.thumbs { display: flex; flex-wrap: wrap; margin-top: 20rpx; }
.thumb-box { position: relative; }
.thumb {
  width: 160rpx; height: 160rpx; border-radius: 14rpx;
  border: 3rpx solid #D2BC96; margin: 0 14rpx 14rpx 0;
}
.section { margin: 30rpx 0 10rpx; }
.pick {
  display: flex; flex-direction: column; align-items: center;
  border: 3rpx solid transparent; border-radius: 40% 60% 55% 45% / 50% 45% 60% 50%;
  padding: 10rpx 20rpx; margin: 6rpx;
}
.pick.on { border-color: #9A6B45; }
.pick-face { font-size: 44rpx; color: #D2BC96; }
.pick.on .pick-face { color: #9A6B45; }
.pick-label { font-size: 24rpx; color: #D2BC96; }
.pick.on .pick-label { color: #9A6B45; }
</style>
