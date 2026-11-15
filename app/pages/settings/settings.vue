<template>
  <view class="page-root">
  <view class="paper-lines"></view>
  <view class="wrap screen">
    <view class="doodle doodle-heart">♡</view>
    <view class="paper-card">
      <view class="tape"></view>
      <view class="row">
        <view style="flex: 1;">
          <view class="title">每日提醒</view>
          <view class="muted">{{ settings.enabled ? '已开启，到点会通知你' : '关闭中' }}</view>
        </view>
        <switch :checked="settings.enabled" color="#9A6B45" @change="toggleEnabled" />
      </view>
    </view>

    <view class="paper-card">
      <view class="tape tape-green"></view>
      <view class="title">提醒时间</view>
      <view class="chips">
        <view class="chip on" v-for="t in settings.times" :key="t" @click="removeTime(t)">
          <text>{{ t }}</text>
          <text class="chip-x"> ✕</text>
        </view>
        <view class="chip" @click="addTime">＋ 添加时间</view>
      </view>
      <picker mode="time" @change="onTimePicked">
        <view class="btn-hand" style="margin-top: 20rpx;">选择一个时间点上方“＋ 添加时间”</view>
      </picker>
    </view>

    <view class="paper-card">
      <view class="title">数据</view>
      <view class="muted" style="line-height: 1.7;">
        日记以文件形式保存在 App 私有空间，卸载会删除。点下方导出可生成备份文件，通过微信/网盘传到新手机。
      </view>
      <view class="btn-hand" style="margin-top: 20rpx;" @click="doExport">导出备份文件</view>
    </view>
  </view>
  </view>
</template>

<script>
import { getSettings, saveSettings } from '@/common/notify.js'
import { exportDataFile } from '@/common/store.js'

export default {
  data() {
    return { settings: getSettings(), picked: '' };
  },
  methods: {
    toggleEnabled(e) {
      this.settings.enabled = e.detail.value;
      saveSettings(this.settings);
      uni.showToast({ title: this.settings.enabled ? '已开启提醒' : '已关闭提醒', icon: 'none' });
    },
    onTimePicked(e) { this.picked = e.detail.value; },
    addTime() {
      if (!this.picked) { uni.showToast({ title: '请先在上方选好时间', icon: 'none' }); return; }
      if (this.settings.times.indexOf(this.picked) >= 0) {
        uni.showToast({ title: '这个时间已经加过啦', icon: 'none' });
        return;
      }
      this.settings.times.push(this.picked);
      this.settings.times.sort();
      saveSettings(this.settings);
      uni.showToast({ title: '已添加 ' + this.picked, icon: 'none' });
    },
    removeTime(t) {
      this.settings.times = this.settings.times.filter((x) => x !== t);
      saveSettings(this.settings);
    },
    doExport() {
      exportDataFile().then((path) => {
        // eslint-disable-next-line
        plus.share.sendWithSystem({
          pictures: [path],
          content: '日记本备份'
        }, () => {}, (err) => {
          uni.showModal({ title: '已导出', content: '备份文件：' + path + '（分享失败时可在手机文件管理的应用目录找到它）', showCancel: false });
        });
      }).catch((e) => {
        uni.showToast({ title: e.message || '导出失败', icon: 'none' });
      });
    }
  }
}
</script>

<style>
.wrap { padding: 20rpx 24rpx; }
.row { display: flex; align-items: center; }
.title { font-size: 34rpx; margin-bottom: 6rpx; }
.chips { display: flex; flex-wrap: wrap; }
.chip {
  display: inline-flex; align-items: center;
  background-color: #FFF7DE; border: 3rpx solid #D2BC96;
  border-radius: 30rpx 10rpx 28rpx 12rpx / 12rpx 28rpx 10rpx 30rpx;
  padding: 8rpx 24rpx; margin: 8rpx 12rpx 0 0; font-size: 28rpx;
}
.chip.on { border-color: #9A6B45; color: #9A6B45; }
.chip-x { color: #C0654A; }
</style>
