<template>
  <view class="page-root">
    <view class="paper-lines"></view>
    <view class="wrap screen">
      <view class="doodle doodle-heart">♡</view>

      <view class="paper-card">
        <view class="tape"></view>
        <view class="row">
          <view class="flex1">
            <view class="title">每日提醒</view>
            <view class="muted">{{ settings.enabled ? '已开启，到点会通知你' : '关闭中' }}</view>
          </view>
          <view class="switch-wrap"><switch :checked="settings.enabled" color="#9A6B45" @change="toggleEnabled" /></view>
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
        </view>
        <picker mode="time" @change="onTimePicked">
          <view class="btn-hand" style="margin-top: 20rpx;">选一个时间点，再点下面添加</view>
        </picker>
        <view class="btn-hand" style="margin-top: 12rpx;" @click="addTime">＋ 添加 {{ picked || '（先选时间）' }}</view>
      </view>

      <view class="paper-card">
        <view class="title">数据</view>
        <view class="muted info">
          新数据存在 App 私有文件 diary_data_v3.json 里，卸载会删除；旧版 diary_data.json 原样保留不覆盖。
        </view>
        <view class="muted info" v-if="state">现在有 {{ (state.notebooks || []).length }} 个本子、{{ (state.records || []).length }} 条记录。</view>
        <view class="btn-hand" style="margin-top: 16rpx;" @click="doExport">导出备份文件（v3 JSON）</view>
        <view class="btn-hand" style="margin-top: 12rpx;" @click="doExportLegacy">导出旧版原始数据（v2）</view>
        <view class="btn-hand" style="margin-top: 12rpx;" @click="goImport">导入旧版备份</view>
      </view>

      <view class="paper-card" @longpress="goSelftest">
        <view class="title">关于</view>
        <view class="muted info">斑斑的日记 {{ appVersion }}（数据字典 v3）· 长按这张卡片可打开自检页</view>
      </view>
    </view>
  </view>
</template>

<script>
import { getSettings, saveSettings } from '@/common/notify.js'
import { ensureReady, exportBackup, exportLegacyV2 } from '@/common/store.js'

export default {
  data() {
    return {
      settings: getSettings(),
      picked: '',
      state: null,
      appVersion: ''
    }
  },
  onShow() {
    const self = this
    try {
      const info = uni.getSystemInfoSync()
      self.appVersion = '2.0.2'
    } catch (e) {
      self.appVersion = '2.0.2'
    }
    ensureReady().then(function (res) {
      if (res && res.ok) self.state = res.state
    })
  },
  methods: {
    toggleEnabled(e) {
      this.settings.enabled = e.detail.value
      saveSettings(this.settings)
      uni.showToast({ title: this.settings.enabled ? '已开启提醒' : '已关闭提醒', icon: 'none' })
    },
    onTimePicked(e) { this.picked = e.detail.value },
    addTime() {
      if (!this.picked) {
        uni.showToast({ title: '请先选一个时间', icon: 'none' })
        return
      }
      if (this.settings.times.indexOf(this.picked) >= 0) {
        uni.showToast({ title: '这个时间已经加过啦', icon: 'none' })
        return
      }
      this.settings.times.push(this.picked)
      this.settings.times.sort()
      saveSettings(this.settings)
      uni.showToast({ title: '已添加 ' + this.picked, icon: 'none' })
    },
    removeTime(t) {
      this.settings.times = this.settings.times.filter(function (x) { return x !== t })
      saveSettings(this.settings)
    },
    doExport() {
      const self = this
      const go = function (state) {
        exportBackup(state || { notebooks: [], records: [] }).then(function (path) {
          uni.showModal({ title: '已导出', content: '备份文件：' + path + '\n可在手机文件管理的应用目录找到。', showCancel: false })
        }).catch(function (e) {
          uni.showToast({ title: (e && e.message) || '导出失败', icon: 'none' })
        })
      }
      if (this.state) {
        go(this.state)
        return
      }
      uni.showLoading({ title: '读取数据' })
      ensureReady().then(function (res) {
        uni.hideLoading()
        if (res && res.ok) {
          self.state = res.state
          go(res.state)
        } else {
          uni.showToast({ title: '数据读取失败', icon: 'none' })
        }
      }).catch(function () { uni.hideLoading() })
    },
    doExportLegacy() {
      exportLegacyV2().then(function (path) {
        uni.showModal({ title: '已导出旧数据', content: '文件：' + path, showCancel: false })
      }).catch(function (e) {
        uni.showToast({ title: (e && e.message) || '没有旧数据', icon: 'none' })
      })
    },
    goSelftest() {
      uni.navigateTo({ url: '/pages/selftest/selftest' })
    },
    goImport() {
      uni.navigateTo({ url: '/pages/import/import' })
    }
  }
}
</script>

<style>
.wrap { padding: 20rpx 24rpx; }
.row { display: flex; align-items: center; }
.flex1 { flex: 1; }
.title { font-size: 32rpx; margin-bottom: 6rpx; }
.chips { display: flex; flex-wrap: wrap; }
.chip {
  display: inline-flex; align-items: center;
  background-color: #FFF7DE; border: 3rpx solid #D2BC96;
  border-radius: 30rpx 10rpx 28rpx 12rpx / 12rpx 28rpx 10rpx 30rpx;
  padding: 8rpx 24rpx; margin: 8rpx 12rpx 0 0; font-size: 28rpx;
}
.chip.on { border-color: #9A6B45; color: #9A6B45; }
.chip-x { color: #C0654A; }
.info { line-height: 1.7; margin-top: 6rpx; }
.switch-wrap { transform: scale(0.72); transform-origin: right center; width: 84rpx; height: 44rpx; }
</style>
