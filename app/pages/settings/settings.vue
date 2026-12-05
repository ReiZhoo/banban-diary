<template>
  <view class="page-root" :class="styleClass" :style="themeStyle">
    <ui-art group="pages" name="settings"></ui-art>
    <view class="paper-lines" :style="wallpaperStyle"></view>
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
        <view class="title">主题色</view>
        <view class="muted info">换导航栏与弹窗的颜色，纸张和本子不变</view>
        <view class="color-grid">
          <view
            class="color-item"
            v-for="c in colorList"
            :key="c.id"
            :class="{ on: colorId === c.id }"
            @click="pickColor(c)"
          >
            <view class="color-dot" :style="{ backgroundColor: c.nav }">
              <view class="color-inner" :style="{ backgroundColor: c.dialog }"></view>
            </view>
            <text class="color-name">{{ c.name }}</text>
          </view>
        </view>
      </view>

      <view class="paper-card">
        <view class="title">壁纸</view>
        <view class="muted info">页面底图，本子卡片仍然清晰</view>
        <view class="wp-grid">
          <view
            class="wp-item"
            v-for="w in wallpaperList"
            :key="w.id"
            :class="{ on: wallpaperId === w.id }"
            @click="pickWallpaper(w)"
          >
            <view class="wp-thumb" :style="wpThumb(w)">
              <text v-if="!w.file" class="wp-none">无</text>
            </view>
            <text class="wp-name">{{ w.name }}</text>
          </view>
        </view>
      </view>

      <view class="paper-card">
        <view class="title">本子样式</view>
        <view class="muted info">书架封面换成对应的手绘贴纸</view>
        <view class="cover-grid">
          <view
            class="cover-item"
            v-for="s in coverStyleList"
            :key="s.id"
            :class="{ on: coverStyleId === s.id }"
            @click="pickCover(s)"
          >
            <view class="cover-thumb"><image class="cover-thumb-img" :src="coverThumbSrc(s)" mode="aspectFit"></image></view>
            <text class="cover-name">{{ s.name }}</text>
            <text class="cover-desc">{{ s.desc }}</text>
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
        <sticker name="bunny" :size="92" :rotate="8" class="about-sticker"></sticker>
      </view>

      <app-ui ref="ui"></app-ui>
    </view>
  </view>
</template>

<script>
import { getSettings, saveSettings } from '@/common/notify.js'
import { ensureReady, exportBackup, exportLegacyV2 } from '@/common/store.js'
import { COLOR_PRESETS, WALLPAPERS, COVER_STYLES, staticFileUrl } from '@/common/appearance.js'
import uiMixin from '@/common/ui-mixin.js'

import TimePicker from '@/components/TimePicker/TimePicker.vue'
import ToggleSwitch from '@/components/ToggleSwitch/ToggleSwitch.vue'
import AppUI from '@/components/AppUI/AppUI.vue'

import UiArt from '@/components/UiArt/UiArt.vue'
import Sticker from '@/components/Sticker/Sticker.vue'

export default {
  components: { TimePicker, ToggleSwitch, UiArt, Sticker, 'app-ui': AppUI },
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
    colorList() { return COLOR_PRESETS },
    wallpaperList() { return WALLPAPERS },
    coverStyleList() { return COVER_STYLES }
  },
  onShow() {
    this.syncTheme()
    const self = this
    self.appVersion = '2.4.0'
    ensureReady().then(function (res) {
      if (res && res.ok) self.state = res.state
    })
  },
  methods: {
    pickColor(c) {
      this.setColorTheme(c.id)
      this.uiToast('主题色：' + c.name)
    },
    pickWallpaper(w) {
      this.setWallpaperTheme(w.id)
      this.uiToast(w.file ? '壁纸：' + w.name : '已关闭壁纸')
    },
    pickCover(s) {
      this.setCoverStyleTheme(s.id)
      this.uiToast('本子样式：' + s.name)
    },
    wpThumb(w) {
      if (!w.file) return { backgroundColor: 'var(--card-soft, #FFFDF7)' }
      return {
        backgroundImage: 'url("' + staticFileUrl(w.file) + '")',
        backgroundSize: 'cover',
        backgroundPosition: 'center center'
      }
    },
    coverThumbSrc(s) {
      return staticFileUrl('covers/' + s.files.diary)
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
/* 主题色 */
.color-grid { display: flex; flex-wrap: wrap; margin-top: 14rpx; }
.color-item { width: 25%; display: flex; flex-direction: column; align-items: center; margin-bottom: 18rpx; }
.color-dot {
  width: 84rpx; height: 84rpx; border-radius: 50%;
  border: 3rpx solid var(--line, #C9B79A); overflow: hidden;
  display: flex; align-items: center; justify-content: center;
}
.color-item.on .color-dot { box-shadow: 0 0 0 4rpx var(--primary, #8F5F3B); }
.color-inner { width: 40rpx; height: 40rpx; border-radius: 50%; border: 2rpx solid rgba(0,0,0,0.08); }
.color-name { font-size: 20rpx; color: var(--ink-soft, #9A7B5E); margin-top: 6rpx; }
.color-item.on .color-name { color: var(--primary, #8F5F3B); }

/* 壁纸 */
.wp-grid { display: flex; flex-wrap: wrap; margin-top: 14rpx; }
.wp-item { width: 31%; margin: 0 3.5% 18rpx 0; display: flex; flex-direction: column; align-items: center; }
.wp-item:nth-child(3n) { margin-right: 0; }
.wp-thumb {
  width: 100%; height: 150rpx; border-radius: 12rpx;
  border: 3rpx solid var(--line, #C9B79A);
  display: flex; align-items: center; justify-content: center;
  background-size: cover; background-position: center;
}
.wp-item.on .wp-thumb { box-shadow: 0 0 0 4rpx var(--primary, #8F5F3B); }
.wp-none { font-size: 24rpx; color: var(--ink-soft, #9A7B5E); }
.wp-name { font-size: 20rpx; color: var(--ink-soft, #9A7B5E); margin-top: 6rpx; }

/* 本子样式 */
.cover-grid { display: flex; flex-wrap: wrap; margin-top: 14rpx; }
.cover-item { width: 30%; margin: 0 5% 16rpx 0; display: flex; flex-direction: column; align-items: center; }
.cover-item:nth-child(3n) { margin-right: 0; }
.cover-thumb {
  width: 100%; height: 190rpx; border-radius: 12rpx;
  border: 3rpx solid var(--line, #C9B79A);
  background-color: var(--card-soft, #FFFDF7);
}
.cover-item.on .cover-thumb { box-shadow: 0 0 0 4rpx var(--primary, #8F5F3B); }
.cover-thumb-img { width: 100%; height: 100%; }
.cover-name { font-size: 22rpx; color: var(--ink, #6B4F3F); margin-top: 8rpx; }
.cover-desc { font-size: 18rpx; color: var(--ink-soft, #9A7B5E); }
.about-sticker { position: absolute; right: 18rpx; bottom: 10rpx; opacity: 0.9; }
</style>