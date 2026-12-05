<template>
  <view class="page-root">
    <view class="paper-lines"></view>
    <view class="wrap screen">
      <view class="doodle doodle-heart">♡</view>

      <view class="topbar">
        <view class="title-box">
          <text class="app-sub">{{ notebooks.length }} 个本子</text>
        </view>
        <view class="flex1"></view>
        <view class="top-btn" @click="goSearch">搜</view>
        <view class="top-btn" @click="goSettings">设</view>
      </view>

      <view v-if="migrationError" class="paper-card err-card">
        <view class="err-title">旧数据迁移失败</view>
        <view class="muted err-text">{{ migrationError }}</view>
        <view class="err-ops">
          <view class="btn-hand half" @click="retryMigrate">重试</view>
          <view class="btn-hand half" @click="exportLegacy">导出旧数据</view>
        </view>
      </view>

      <view v-if="!loaded" class="empty">
        <text class="muted">正在打开书架…</text>
      </view>
      <view v-else-if="!notebooks.length" class="empty">
        <text class="empty-face">▤</text>
        <text class="muted">书架还是空的，点右下角 ＋ 建一个本子</text>
      </view>

      <view class="shelf" v-else>
        <view
          class="slot"
          v-for="(nb, i) in notebooks"
          :key="nb.id"
          :class="{ dragging: drag.active && drag.index === i, sorting: sortMode }"
          @click="openNotebook(nb)"
          @longpress="openMenu(nb, i)"
          @touchstart="onTouchStart($event, i)"
          @touchmove="onTouchMove($event)"
          @touchend="onTouchEnd"
          @touchcancel="onTouchEnd"
        >
          <view class="cover" :style="{ backgroundColor: coverOf(nb).bg, borderColor: coverOf(nb).ink }">
            <text class="cover-mark" :style="{ color: coverOf(nb).ink }">{{ coverOf(nb).mark }}</text>
            <view class="cover-line" :style="{ backgroundColor: coverOf(nb).ink }"></view>
            <text class="cover-type" :style="{ color: coverOf(nb).ink }">{{ typeLabelOf(nb) }}</text>
          </view>
          <text class="book-name">{{ nb.title }}</text>
          <text class="book-count">{{ counts[nb.id] || 0 }} 条</text>
        </view>
      </view>

      <view v-if="sortMode" class="sort-tip">
        <text class="sort-text">拖动本子调整顺序，松手保存</text>
        <view class="btn-hand mini" @click="exitSort">完成</view>
      </view>

      <view class="fab" @click="openPicker">＋</view>

      <view v-if="showPicker" class="mask" @click="showPicker = false">
        <view class="picker" @click.stop="noop">
          <view class="picker-title">新建本子，先选类型</view>
          <view class="type-grid">
            <view class="type-item" v-for="t in typeList" :key="t.key" @click="chooseType(t)">
              <view class="type-mark" :style="{ backgroundColor: t.cover.bg, color: t.cover.ink, borderColor: t.cover.ink }">{{ t.cover.mark }}</view>
              <text class="type-label">{{ t.label }}</text>
            </view>
          </view>
        </view>
      </view>

      <PromptDialog
        :visible="prompt.visible"
        :title="prompt.title"
        :value="prompt.value"
        :placeholder="prompt.placeholder"
        @cancel="prompt.visible = false"
        @confirm="onPromptConfirm"
      />
    </view>
  </view>
</template>

<script>
import { ensureReady, retryReady, saveState, exportLegacyV2 } from '@/common/store.js'
import { TYPE_ORDER, TYPES, getType, typeLabel } from '@/common/schema.js'
import { newId } from '@/common/util.js'
import { nowISO } from '@/common/date.js'

import PromptDialog from '@/components/PromptDialog/PromptDialog.vue'

export default {
  components: { PromptDialog },
  data() {
    return {
      loaded: false,
      state: null,
      notebooks: [],
      counts: {},
      migrationError: '',
      showPicker: false,
      sortMode: false,
      drag: { active: false, index: -1, startX: 0, startY: 0 },
      suppressClickUntil: 0,
      prompt: {
        visible: false,
        title: '',
        value: '',
        placeholder: '',
        action: null
      }
    }
  },
  computed: {
    typeList() {
      return TYPE_ORDER.map(function (k) { return TYPES[k] })
    }
  },
  onShow() {
    this.load()
  },
  methods: {
    noop() {},
    load() {
      const self = this
      ensureReady().then(function (res) {
        if (!res || !res.ok) {
          self.migrationError = (res && res.error) || '未能读取旧数据'
          self.loaded = true
          return
        }
        self.migrationError = ''
        self.state = res.state
        self.layState()
        self.loaded = true
      }).catch(function (e) {
        self.migrationError = String((e && e.message) || e)
        self.loaded = true
      })
    },
    layState() {
      const st = this.state
      const list = (st.notebooks || []).slice().sort(function (a, b) { return a.order - b.order })
      const counts = {}
      ;(st.records || []).forEach(function (r) {
        counts[r.notebookId] = (counts[r.notebookId] || 0) + 1
      })
      this.notebooks = list
      this.counts = counts
    },
    coverOf(nb) {
      return getType(nb.type).cover
    },
    typeLabelOf(nb) {
      return typeLabel(nb.type)
    },
    openNotebook(nb) {
      if (this.sortMode) return
      if (Date.now() < this.suppressClickUntil) return
      uni.navigateTo({ url: '/pages/notebook/notebook?notebookId=' + nb.id })
    },
    goSearch() { uni.navigateTo({ url: '/pages/search/search' }) },
    goSettings() { uni.navigateTo({ url: '/pages/settings/settings' }) },
    retryMigrate() {
      const self = this
      uni.showLoading({ title: '正在重试' })
      retryReady().then(function (res) {
        uni.hideLoading()
        if (res && res.ok) {
          self.migrationError = ''
          self.state = res.state
          self.layState()
          uni.showToast({ title: '迁移完成', icon: 'none' })
        } else {
          uni.showToast({ title: '仍失败，旧数据还在', icon: 'none' })
        }
      }).catch(function () { uni.hideLoading() })
    },
    exportLegacy() {
      exportLegacyV2().then(function (path) {
        uni.showModal({ title: '已导出旧数据', content: '文件：' + path + '\n可在手机文件管理的应用目录找到。', showCancel: false })
      }).catch(function (e) {
        uni.showToast({ title: (e && e.message) || '导出失败', icon: 'none' })
      })
    },
    openPicker() { this.showPicker = true },
    chooseType(t) {
      this.showPicker = false
      this.prompt = {
        visible: true,
        title: '给「' + t.label + '」本子起个名字',
        value: t.label,
        placeholder: '本子名',
        action: { kind: 'create', type: t.key }
      }
    },
    openMenu(nb, i) {
      const self = this
      this.suppressClickUntil = Date.now() + 800
      uni.showActionSheet({
        itemList: ['重命名', '拖动排序', '删除本子'],
        success(res) {
          if (res.tapIndex === 0) self.startRename(nb)
          else if (res.tapIndex === 1) self.sortMode = true
          else self.confirmDelete(nb)
        }
      })
    },
    startRename(nb) {
      this.prompt = {
        visible: true,
        title: '修改本子名',
        value: nb.title,
        placeholder: '本子名',
        action: { kind: 'rename', id: nb.id }
      }
    },
    onPromptConfirm(value) {
      const action = this.prompt.action
      this.prompt.visible = false
      if (!action) return
      const self = this
      const st = this.state
      if (action.kind === 'create') {
        const maxOrder = (st.notebooks || []).reduce(function (m, n) { return Math.max(m, n.order) }, -1)
        st.notebooks.push({
          id: newId('nb'),
          type: action.type,
          title: value,
          order: maxOrder + 1,
          createdAt: nowISO()
        })
      } else if (action.kind === 'rename') {
        st.notebooks.forEach(function (n) { if (n.id === action.id) n.title = value })
      }
      saveState(st).then(function () { self.layState() })
    },
    confirmDelete(nb) {
      const self = this
      uni.showModal({
        title: '删除「' + nb.title + '」？',
        content: '本子里的 ' + (this.counts[nb.id] || 0) + ' 条记录会一起删掉，删了找不回来。',
        confirmText: '删除', cancelText: '再想想', confirmColor: '#C0654A',
        success(res) {
          if (!res.confirm) return
          const st = self.state
          st.notebooks = st.notebooks.filter(function (n) { return n.id !== nb.id })
          st.records = st.records.filter(function (r) { return r.notebookId !== nb.id })
          st.notebooks.forEach(function (n, i) { n.order = i })
          saveState(st).then(function () {
            self.layState()
            uni.showToast({ title: '已删除', icon: 'none' })
          })
        }
      })
    },
    exitSort() {
      this.sortMode = false
      this.drag = { active: false, index: -1, startX: 0, startY: 0 }
    },
    onTouchStart(e, i) {
      if (!this.sortMode) return
      const t = e.touches && e.touches[0]
      if (!t) return
      this.drag = { active: true, index: i, startX: t.clientX, startY: t.clientY }
    },
    onTouchMove(e) {
      if (!this.sortMode || !this.drag.active) return
      if (e && e.preventDefault) e.preventDefault()
      const t = e.touches && e.touches[0]
      if (!t) return
      const info = uni.getSystemInfoSync()
      const cellW = info.windowWidth / 2
      const cellH = cellW * 1.45
      const dx = t.clientX - this.drag.startX
      const dy = t.clientY - this.drag.startY
      let target = this.drag.index + Math.round(dy / cellH) * 2 + Math.round(dx / cellW)
      target = Math.max(0, Math.min(this.notebooks.length - 1, target))
      if (target !== this.drag.index) {
        const list = this.notebooks.slice()
        const item = list.splice(this.drag.index, 1)[0]
        list.splice(target, 0, item)
        this.notebooks = list
        this.drag.index = target
        this.drag.startX = t.clientX
        this.drag.startY = t.clientY
      }
    },
    onTouchEnd() {
      if (!this.sortMode || !this.drag.active) {
        this.drag.active = false
        return
      }
      this.drag.active = false
      const st = this.state
      const orderMap = {}
      this.notebooks.forEach(function (n, i) { orderMap[n.id] = i })
      st.notebooks.forEach(function (n) {
        if (orderMap[n.id] !== undefined) n.order = orderMap[n.id]
      })
      st.notebooks.sort(function (a, b) { return a.order - b.order })
      saveState(st).then(() => {})
    }
  }
}
</script>

<style>
.wrap { padding: 20rpx 24rpx 180rpx; }
.topbar { display: flex; align-items: center; margin-bottom: 10rpx; }
.title-box { display: flex; flex-direction: column; }
.app-title { font-size: 40rpx; color: #6B4F3F; }
.app-sub { font-size: 22rpx; color: #D2BC96; margin-top: 2rpx; }
.flex1 { flex: 1; }
.top-btn {
  width: 58rpx; height: 58rpx; line-height: 54rpx; text-align: center;
  border: 3rpx solid #D2BC96; color: #9A6B45; font-size: 26rpx;
  border-radius: 40% 60% 55% 45% / 50% 45% 60% 50%; margin-left: 14rpx;
}
.err-card { border-color: #C0654A; }
.err-title { font-size: 32rpx; color: #C0654A; }
.err-text { margin-top: 8rpx; line-height: 1.6; }
.err-ops { display: flex; margin-top: 16rpx; }
.half { flex: 1; margin: 0 8rpx; }
.empty { display: flex; flex-direction: column; align-items: center; padding: 140rpx 0; }
.empty-face { font-size: 120rpx; color: #D2BC96; margin-bottom: 20rpx; }
.shelf { display: flex; flex-wrap: wrap; justify-content: space-between; margin-top: 16rpx; }
.slot { width: 48%; margin-bottom: 34rpx; display: flex; flex-direction: column; align-items: center; }
.slot.dragging { transform: scale(1.04) rotate(-1deg); opacity: 0.92; }
.cover {
  width: 100%; height: 300rpx; border: 4rpx solid #9A6B45;
  border-radius: 16rpx 40rpx 16rpx 34rpx / 34rpx 16rpx 40rpx 16rpx;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  position: relative; overflow: hidden;
}
.cover-mark { font-size: 72rpx; opacity: 0.85; }
.cover-line { width: 60%; height: 3rpx; opacity: 0.5; margin-top: 10rpx; }
.cover-type { position: absolute; bottom: 14rpx; font-size: 22rpx; opacity: 0.8; }
.book-name { margin-top: 12rpx; font-size: 30rpx; color: #6B4F3F; }
.book-count { font-size: 21rpx; color: #D2BC96; margin-top: 2rpx; }
.sort-tip {
  position: fixed; left: 24rpx; right: 24rpx; bottom: 40rpx; z-index: 20;
  display: flex; align-items: center; justify-content: space-between;
  background-color: #FFF7DE; border: 3rpx solid #9A6B45; border-radius: 24rpx;
  padding: 16rpx 22rpx;
}
.sort-text { font-size: 24rpx; color: #9A6B45; }
.mini { font-size: 24rpx; padding: 8rpx 22rpx; }
.fab {
  position: fixed; right: 40rpx; bottom: 90rpx;
  width: 110rpx; height: 110rpx; line-height: 100rpx; text-align: center;
  background-color: #9A6B45; color: #FDF9F0; font-size: 56rpx;
  border-radius: 45% 55% 48% 52% / 52% 48% 55% 45%;
  box-shadow: 0 6rpx 20rpx rgba(92, 64, 51, 0.3);
}
.mask {
  position: fixed; left: 0; top: 0; right: 0; bottom: 0; z-index: 999;
  background-color: rgba(60, 40, 30, 0.35);
  display: flex; align-items: flex-end;
}
.picker {
  width: 100%; background-color: #FDF9F0;
  border-radius: 34rpx 34rpx 0 0; padding: 28rpx 24rpx 50rpx;
}
.picker-title { font-size: 32rpx; color: #6B4F3F; text-align: center; margin-bottom: 20rpx; }
.type-grid { display: flex; flex-wrap: wrap; }
.type-item { width: 25%; display: flex; flex-direction: column; align-items: center; margin-bottom: 24rpx; }
.type-mark {
  width: 96rpx; height: 96rpx; line-height: 92rpx; text-align: center;
  border: 3rpx solid #D2BC96; border-radius: 22rpx 34rpx 20rpx 30rpx / 30rpx 20rpx 34rpx 22rpx;
  font-size: 40rpx;
}
.type-label { margin-top: 8rpx; font-size: 23rpx; color: #6B4F3F; }
</style>
