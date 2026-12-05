<template>
  <view class="page-root" :class="styleClass" :style="themeStyle">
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
          <toggle-switch :value="!!settings.enabled" @input="onToggleEnabled"></toggle-switch>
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
        <view class="btn-hand" style="margin-top: 20rpx;" @click="timeOpen = true">选一个时间点，再点下面添加</view>
        <view class="btn-hand" style="margin-top: 12rpx;" @click="addTime">＋ 添加 {{ picked || '（先选时间）' }}</view>
        <time-picker
          :visible="timeOpen"
          :value="picked || '21:00'"
          @cancel="timeOpen = false"
          @confirm="onTimePicked"
        ></time-picker>
      </view>

      <view class="paper-card">
        <view class="tape tape-green"></view>
        <view class="title">主题</view>
        <view class="muted info">换一套纸张、墨色与本子装帧</view>
        <view class="theme-grid">
          <view
            class="theme-item"
            v-for="t in themes"
            :key="t.id"
            :class="{ on: themeId === t.id }"
            @click="pickTheme(t)"
          >
            <view class="theme-swatch" :style="{ backgroundColor: t.colors.bg, borderColor: t.colors.line, borderRadius: swatchRadius(t) }">
              <view class="swatch-card" :style="{ backgroundColor: t.colors.card }"></view>
              <view class="swatch-dot" :style="{ backgroundColor: t.colors.primary }"></view>
              <view class="swatch-dot small" :style="{ backgroundColor: t.colors.accent }"></view>
            </view>
            <text class="theme-name">{{ t.name }}</text>
            <text class="theme-desc">{{ styleName(t) }} · {{ t.desc }}</text>
          </view>
        </view>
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

      <app-ui ref="ui"></app-ui>
    </view>
  </view>
</template>

<script>
import { getSettings, saveSettings } from '@/common/notify.js'
import { ensureReady, exportBackup, exportLegacyV2 } from '@/common/store.js'
import { THEMES } from '@/common/themes.js'
import uiMixin from '@/common/ui-mixin.js'

import TimePicker from '@/components/TimePicker/TimePicker.vue'
import ToggleSwitch from '@/components/ToggleSwitch/ToggleSwitch.vue'
import AppUI from '@/components/AppUI/AppUI.vue'

export default {
  components: { TimePicker, ToggleSwitch, 'app-ui': AppUI },
  mixins: [uiMixin],
  data() {
    return {
      settings: getSettings(),
      picked: '',
      timeOpen: false,
      state: null,
      appVersion: ''
    }
  },
  computed: {
    themes() { return THEMES }
  },
  onShow() {
    this.syncTheme()
    const self = this
    self.appVersion = '2.3.0'
    ensureReady().then(function (res) {
      if (res && res.ok) self.state = res.state
    })
  },
  methods: {
    styleName(t) {
      const map = { classic: '手绘', sticker: '贴纸', minimal: '极简', vintage: '复古' }
      return map[(t.style && t.style.id) || 'classic'] || ''
    },
    swatchRadius(t) {
      const shape = (t.style && t.style.coverShape) || 'hand'
      if (shape === 'square') return '6rpx'
      if (shape === 'soft') return '24rpx'
      return '18rpx 8rpx 16rpx 10rpx'
    },
    pickTheme(t) {
      this.switchTheme(t.id)
      this.uiToast('已切换主题：' + t.name)
    },
    onToggleEnabled(v) {
      this.settings.enabled = !!v
      saveSettings(this.settings)
      this.uiToast(this.settings.enabled ? '已开启提醒' : '已关闭提醒')
    },
    onTimePicked(time) {
      this.timeOpen = false
      this.picked = time
    },
    addTime() {
      if (!this.picked) {
        this.uiToast('请先选一个时间')
        return
      }
      if (this.settings.times.indexOf(this.picked) >= 0) {
        this.uiToast('这个时间已经加过啦')
        return
      }
      this.settings.times.push(this.picked)
      this.settings.times.sort()
      saveSettings(this.settings)
      this.uiToast('已添加 ' + this.picked)
    },
    removeTime(t) {
      this.settings.times = this.settings.times.filter(function (x) { return x !== t })
      saveSettings(this.settings)
    },
    doExport() {
      const self = this
      const go = function (state) {
        exportBackup(state || { notebooks: [], records: [] }).then(function (path) {
          self.uiAlert({ title: '已导出', content: '备份文件：' + path + '\n可在手机文件管理的应用目录找到。' })
        }).catch(function (e) {
          self.uiToast((e && e.message) || '导出失败')
        })
      }
      if (this.state) {
        go(this.state)
        return
      }
      this.uiLoading('读取数据')
      ensureReady().then(function (res) {
        self.uiHideLoading()
        if (res && res.ok) {
          self.state = res.state
          go(res.state)
        } else {
          self.uiToast('数据读取失败')
        }
      }).catch(function () { self.uiHideLoading() })
    },
    doExportLegacy() {
      const self = this
      exportLegacyV2().then(function (path) {
        self.uiAlert({ title: '已导出旧数据', content: '文件：' + path })
      }).catch(function (e) {
        self.uiToast((e && e.message) || '没有旧数据')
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
  background-color: var(--card, #FFF7DE); border: 3rpx solid var(--muted, #D2BC96);
  border-radius: 30rpx 10rpx 28rpx 12rpx / 12rpx 28rpx 10rpx 30rpx;
  padding: 8rpx 24rpx; margin: 8rpx 12rpx 0 0; font-size: 28rpx;
}
.chip.on { border-color: var(--primary, #9A6B45); color: var(--primary, #9A6B45); }
.chip-x { color: var(--danger, #C0654A); }
.info { line-height: 1.7; margin-top: 6rpx; }
.switch-wrap { transform: scale(0.72); transform-origin: right center; width: 84rpx; height: 44rpx; }

/* 主题选择 */
.theme-grid { display: flex; flex-wrap: wrap; margin-top: 14rpx; }
.theme-item {
  width: 48%; margin: 0 4% 20rpx 0;
  display: flex; flex-direction: column;
}
.theme-item:nth-child(2n) { margin-right: 0; }
.theme-swatch {
  position: relative; height: 126rpx; border: 3rpx solid var(--line, #C9B79A);
  border-radius: 18rpx 8rpx 16rpx 10rpx; overflow: hidden; padding: 14rpx;
}
.theme-item.on .theme-swatch { box-shadow: 0 0 0 4rpx var(--primary, #9A6B45); }
.swatch-card {
  width: 70%; height: 64rpx; border-radius: 8rpx;
  border: 2rpx solid var(--line-soft, #EFE2CA);
}
.swatch-dot {
  position: absolute; right: 18rpx; bottom: 18rpx;
  width: 30rpx; height: 30rpx; border-radius: 50%;
}
.swatch-dot.small { right: 56rpx; width: 22rpx; height: 22rpx; bottom: 22rpx; }
.theme-name { font-size: 26rpx; color: var(--ink, #6B4F3F); margin-top: 8rpx; }
.theme-desc { font-size: 20rpx; color: var(--ink-soft, #9A7B5E); margin-top: 2rpx; }
.theme-item.on .theme-name { color: var(--primary, #9A6B45); }
</style>
