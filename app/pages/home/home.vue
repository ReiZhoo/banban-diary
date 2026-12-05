<template>
  <view class="page-root" :class="styleClass" :style="themeStyle">
    <ui-art group="pages" name="home"></ui-art>
    <view class="paper-lines" :style="wallpaperStyle"></view>

    <!-- 自绘顶栏：搜索 / 设置图标与「我的书架」在同一行（pages.json 已设 navigationStyle: custom） -->
    <view class="nav-custom">
      <view class="nav-row">
        <icon-btn type="search" @select="goSearch"></icon-btn>
        <view class="nav-title"><text class="nav-title-text">我的书架</text></view>
        <icon-btn type="more" @select="goSettings"></icon-btn>
      </view>
    </view>

    <view class="wrap screen">
      <view class="doodle doodle-heart">♡</view>

      <sticker class="deco-cloud" name="cloud" :size="120" :opacity="0.5"></sticker>
      <sticker class="deco-heart" name="heart" :size="58" :rotate="12" :opacity="0.75"></sticker>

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
        <sticker name="note" :size="140" :rotate="-6"></sticker>
        <text class="muted">书架还是空的，点右下角 ＋ 建一个本子</text>
      </view>

      <view class="shelf" :class="'shelf-' + shelfVariant" v-else>
        <view v-if="shelfVariant === 'journal'" class="journal-head">
          <text class="journal-head-title">我的手账架</text>
          <text class="journal-head-line"></text>
        </view>
        <view
          class="slot"
          v-for="(nb, i) in notebooks"
          :key="nb.id"
          :style="slotStyle(nb, i)"
          :class="{ dragging: drag.active && drag.index === i, sorting: sortMode }"
          @click="openNotebook(nb)"
          @longpress="openMenu(nb, i)"
          @touchstart="onTouchStart($event, i)"
          @touchmove="onTouchMove($event)"
          @touchend="onTouchEnd"
          @touchcancel="onTouchEnd"
        >
          <view v-if="shelfVariant === 'journal'" class="journal-index">{{ i + 1 }}</view>
          <notebook-cover :notebook="nb" :count="counts[nb.id] || 0" :theme="theme"></notebook-cover>
          <view v-if="shelfVariant === 'journal'" class="journal-note">写一页，贴一张</view>
        </view>
      </view>

      <view class="count-line bottom">
        <text class="app-sub">{{ notebooks.length }} 个本子</text>
        <sticker name="cat" :size="64" :rotate="-8"></sticker>
      </view>

      <view v-if="sortMode" class="sort-tip">
        <text class="sort-text">按住本子拖动，松手保存顺序</text>
        <view class="btn-hand mini" @click="exitSort">完成</view>
      </view>

      <view class="fab" v-if="!sortMode && !showPicker" @click="openPicker"><text class="fab-plus">＋</text></view>

      <view v-if="showPicker" class="mask picker-mask" @click="showPicker = false">
        <view class="picker" @click.stop="noop">
          <view class="picker-title">新建本子，先选类型</view>
          <view class="type-grid">
            <view class="type-item" v-for="t in typeList" :key="t.key" @click="chooseType(t)">
              <notebook-cover
                :type-key="t.key"
                :theme="theme"
                mode="mini"
                :show-name="false"
                :show-count="false"
              ></notebook-cover>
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



      <view v-if="coverPick.visible" class="cover-mask" @click="coverPick.visible = false">
        <view class="cover-panel" @click.stop="noop">
          <view class="cover-panel-title">选封面样式</view>
          <view class="cover-panel-grid">
            <view
              class="cover-panel-item"
              v-for="s in coverStyles"
              :key="s.id"
              :class="{ on: coverPick.value === s.id }"
              @click="onCoverStylePicked(s)"
            >
              <image class="cover-panel-thumb" :src="coverArt(s)" mode="aspectFit"></image>
              <text class="cover-panel-name">{{ s.name }}</text>
            </view>
          </view>
          <view class="btn-hand" @click="coverPick.visible = false">取消</view>
        </view>
      </view>

      <app-ui ref="ui"></app-ui>
    </view>
  </view>
</template>

<script>
import { ensureReady, retryReady, saveState, exportLegacyV2 } from '@/common/store.js'
import { TYPE_ORDER, TYPES } from '@/common/schema.js'
import { newId } from '@/common/util.js'
import { nowISO } from '@/common/date.js'
import { COVER_STYLES, coverArtOf } from '@/common/appearance.js'
import uiMixin from '@/common/ui-mixin.js'

import PromptDialog from '@/components/PromptDialog/PromptDialog.vue'
import NotebookCover from '@/components/NotebookCover/NotebookCover.vue'
import IconBtn from '@/components/IconBtn/IconBtn.vue'
import AppUI from '@/components/AppUI/AppUI.vue'

import UiArt from '@/components/UiArt/UiArt.vue'
import Sticker from '@/components/Sticker/Sticker.vue'
import { uiVariant, shelfCols } from '@/common/theme-ui.js'

export default {
  components: { PromptDialog, NotebookCover, IconBtn, UiArt, Sticker, 'app-ui': AppUI },
  mixins: [uiMixin],
  data() {
    return {
      loaded: false,
      state: null,
      notebooks: [],
      counts: {},
      migrationError: '',
      showPicker: false,
      sortMode: false,
      drag: { active: false, index: -1, startX: 0, startY: 0, grabX: 0, grabY: 0, offsetX: 0, offsetY: 0, metrics: null },
      flipMap: {},
      suppressClickUntil: 0,
      prompt: {
        visible: false,
        title: '',
        value: '',
        placeholder: '本子名',
        action: null
      },
      coverPick: {
        visible: false,
        notebookId: '',
        value: ''
      }
    }
  },
  computed: {
    typeList() {
      return TYPE_ORDER.map(function (k) { return TYPES[k] })
    },
    coverStyles() { return COVER_STYLES },
    shelfVariant() { return uiVariant(this.themeId, 'shelf') },
    cols() { return shelfCols(this.themeId) }
  },
  onShow() {
    this.syncTheme()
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
    openNotebook(nb) {
      if (this.sortMode) return
      if (Date.now() < this.suppressClickUntil) return
      uni.navigateTo({ url: '/pages/notebook/notebook?notebookId=' + nb.id })
    },
    goSearch() { uni.navigateTo({ url: '/pages/search/search' }) },
    goSettings() { uni.navigateTo({ url: '/pages/settings/settings' }) },
    retryMigrate() {
      const self = this
      this.uiLoading('正在重试')
      retryReady().then(function (res) {
        self.uiHideLoading()
        if (res && res.ok) {
          self.migrationError = ''
          self.state = res.state
          self.layState()
          self.uiToast('迁移完成')
        } else {
          self.uiToast('仍失败，旧数据还在')
        }
      }).catch(function () { self.uiHideLoading() })
    },
    exportLegacy() {
      const self = this
      exportLegacyV2().then(function (path) {
        self.uiAlert({ title: '已导出旧数据', content: '文件：' + path + '\n可在手机文件管理的应用目录找到。' })
      }).catch(function (e) {
        self.uiToast((e && e.message) || '导出失败')
      })
    },
    openPicker() {
      if (this.sortMode) return
      this.showPicker = true
    },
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
      this.uiSheet({
        title: nb.title,
        items: [
          { label: '改名字' },
          { label: '换封面样式' },
          { label: '拖动排序' },
          { label: '删除本子', danger: true }
        ]
      }).then(function (index) {
        if (index === 0) self.startRename(nb)
        else if (index === 1) self.openCoverStyle(nb)
        else if (index === 2) self.enterSort()
        else if (index === 3) self.confirmDelete(nb)
      })
    },
    startRename(nb) {
      this.prompt = {
        visible: true,
        title: '改本子名',
        value: nb.title,
        placeholder: '本子名',
        action: { kind: 'rename', id: nb.id }
      }
    },
    coverArt(s) { return coverArtOf(s.id, 'diary') },
    openCoverStyle(nb) {
      this.coverPick = { visible: true, notebookId: nb.id, value: nb.coverStyle || 'a' }
    },
    onCoverStylePicked(s) {
      const self = this
      const st = this.state
      const id = this.coverPick.notebookId
      this.coverPick.visible = false
      ;(st.notebooks || []).forEach(function (n) { if (n.id === id) n.coverStyle = s.id })
      saveState(st).then(function () {
        self.layState()
        self.uiToast('已换成「' + s.name + '」')
      })
    },
    onPromptConfirm(value) {
      const action = this.prompt.action
      this.prompt.visible = false
      if (!action) return
      const self = this
      const st = this.state
      if (action.kind === 'create') {
        const maxOrder = (st.notebooks || []).reduce(function (m, n) { return Math.max(m, n.order) }, -1)
        const nb = {
          id: newId('nb'),
          type: action.type,
          title: value,
          order: maxOrder + 1,
          createdAt: nowISO()
        }
        st.notebooks.push(nb)
      } else if (action.kind === 'rename') {
        st.notebooks.forEach(function (n) {
          if (n.id !== action.id) return
          n.title = value
        })
      }
      saveState(st).then(function () { self.layState() })
    },
    confirmDelete(nb) {
      const self = this
      this.uiConfirm({
        title: '删除「' + nb.title + '」？',
        content: '本子里的 ' + (this.counts[nb.id] || 0) + ' 条记录会一起删掉，删了找不回来。',
        confirmText: '删除',
        cancelText: '再想想',
        danger: true
      }).then(function (ok) {
        if (!ok) return
        const st = self.state
        st.notebooks = st.notebooks.filter(function (n) { return n.id !== nb.id })
        st.records = st.records.filter(function (r) { return r.notebookId !== nb.id })
        st.notebooks.forEach(function (n, i) { n.order = i })
        saveState(st).then(function () {
          self.layState()
          self.uiToast('已删除')
        })
      })
    },

    // ---------------- 拖动排序 ----------------
    enterSort() {
      this.sortMode = true
      this.flipMap = {}
      this.drag = { active: false, index: -1, startX: 0, startY: 0, grabX: 0, grabY: 0, offsetX: 0, offsetY: 0, metrics: null }
      this.uiToast('按住本子拖动，松手保存')
    },
    exitSort() {
      this.sortMode = false
      this.flipMap = {}
      this.drag = { active: false, index: -1, startX: 0, startY: 0, grabX: 0, grabY: 0, offsetX: 0, offsetY: 0, metrics: null }
    },
    measureShelf(cb) {
      const q = uni.createSelectorQuery().in(this)
      q.selectAll('.slot').boundingClientRect()
      q.exec(function (res) {
        const slots = (res && res[0]) || []
        if (slots.length < 2) { cb(null); return }
        const cellW = Math.max(1, slots[1].left - slots[0].left)
        const cellH = slots.length > this.cols ? Math.max(1, slots[this.cols].top - slots[0].top) : (slots[0].height + 20)
        cb({ left: slots[0].left, top: slots[0].top, cellW: cellW, cellH: cellH })
      })
    },
    measureSlotsById(cb) {
      const self = this
      const q = uni.createSelectorQuery().in(this)
      q.selectAll('.slot').boundingClientRect()
      q.exec(function (res) {
        const arr = (res && res[0]) || []
        const map = {}
        arr.forEach(function (r, i) {
          const nb = self.notebooks[i]
          if (nb) map[nb.id] = r
        })
        cb(map)
      })
    },
    onTouchStart(e, i) {
      if (!this.sortMode) return
      const t = e.touches && e.touches[0]
      if (!t) return
      const self = this
      this.suppressClickUntil = Date.now() + 600
      this.measureShelf(function (m) {
        if (!m) return
        self.suppressClickUntil = Date.now() + 600
        const cx = m.left + (i % this.cols) * m.cellW + m.cellW / 2
        const cy = m.top + Math.floor(i / this.cols) * m.cellH + m.cellH / 2
        self.drag = {
          active: true,
          index: i,
          startX: t.clientX,
          startY: t.clientY,
          grabX: t.clientX - cx,
          grabY: t.clientY - cy,
          offsetX: 0,
          offsetY: 0,
          metrics: m
        }
      })
    },
    onTouchMove(e) {
      if (!this.sortMode || !this.drag.active) return
      const t = e.touches && e.touches[0]
      if (!t) return
      if (e.preventDefault) e.preventDefault()
      const m = this.drag.metrics
      if (!m) return
      const desiredX = t.clientX - this.drag.grabX
      const desiredY = t.clientY - this.drag.grabY
      let col = Math.floor((desiredX - m.left) / m.cellW)
      col = Math.max(0, Math.min(this.cols - 1, col))
      let row = Math.floor((desiredY - m.top) / m.cellH)
      row = Math.max(0, row)
      let target = row * this.cols + col
      target = Math.max(0, Math.min(this.notebooks.length - 1, target))
      if (target !== this.drag.index) this.reorderTo(target)
      const idx = this.drag.index
      const cx = m.left + (idx % this.cols) * m.cellW + m.cellW / 2
      const cy = m.top + Math.floor(idx / this.cols) * m.cellH + m.cellH / 2
      this.drag.offsetX = desiredX - cx
      this.drag.offsetY = desiredY - cy
    },
    reorderTo(target) {
      const self = this
      const draggedId = this.notebooks[this.drag.index] ? this.notebooks[this.drag.index].id : ''
      this.measureSlotsById(function (before) {
        const list = self.notebooks.slice()
        const item = list.splice(self.drag.index, 1)[0]
        list.splice(target, 0, item)
        self.notebooks = list
        self.drag.index = target
        self.$nextTick(function () {
          self.measureSlotsById(function (after) {
            const flip = {}
            Object.keys(before).forEach(function (id) {
              if (id === draggedId) return
              const a = after[id]
              if (!a) return
              const dx = before[id].left - a.left
              const dy = before[id].top - a.top
              if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) flip[id] = { dx: dx, dy: dy }
            })
            self.flipMap = flip
            setTimeout(function () { self.flipMap = {} }, 30)
          })
        })
      })
    },
    onTouchEnd() {
      if (!this.drag.active) return
      this.drag.active = false
      this.drag.metrics = null
      this.drag.offsetX = 0
      this.drag.offsetY = 0
      const st = this.state
      if (!st) return
      const orderMap = {}
      this.notebooks.forEach(function (n, i) { orderMap[n.id] = i })
      st.notebooks.forEach(function (n) {
        if (orderMap[n.id] !== undefined) n.order = orderMap[n.id]
      })
      st.notebooks.sort(function (a, b) { return a.order - b.order })
      saveState(st).then(function () {})
    },
    slotStyle(nb, i) {
      if (this.drag.active && this.drag.index === i) {
        return {
          transform: 'translate3d(' + Math.round(this.drag.offsetX) + 'px,' + Math.round(this.drag.offsetY) + 'px,0) scale(1.05) rotate(-1.2deg)',
          transition: 'none',
          zIndex: 30,
          position: 'relative'
        }
      }
      const f = this.flipMap[nb.id]
      if (f) {
        return {
          transform: 'translate3d(' + f.dx + 'px,' + f.dy + 'px,0)',
          transition: 'transform 0.18s ease'
        }
      }
      return {}
    }
  }
}
</script>

<style>
.wrap { padding: 34rpx 24rpx 180rpx; }

/* 自绘顶栏：整条与原生导航栏同高同色，图标与标题在同一行 */
.nav-custom {
  position: sticky; top: 0; z-index: 50;
  background-color: var(--nav-bg, #8A5A3C);
  padding-top: calc(var(--status-bar-height, 44rpx) + 26rpx);
}
.nav-row {
  position: relative; height: 120rpx; padding-bottom: 18rpx; display: flex; align-items: center;
  justify-content: space-between; padding: 0 20rpx;
}
.nav-title {
  position: absolute; left: 0; right: 0; top: 0; bottom: 0;
  display: flex; align-items: center; justify-content: center;
  pointer-events: none;
}
.nav-title-text {
  font-size: 34rpx; color: var(--nav-ink, #FFF7DE); letter-spacing: 2rpx;
}
.nav-custom .ic-glass {
  border-color: var(--nav-ink, #FFF7DE);
  background-color: transparent;
}
.nav-custom .ic-handle { background-color: var(--nav-ink, #FFF7DE); }
.nav-custom .ic-dot { background-color: var(--nav-ink, #FFF7DE); }
.count-line { display: flex; align-items: center; padding: 2rpx 0 6rpx; }
.count-line.bottom { justify-content: center; margin-top: 8rpx; }

.app-sub { font-size: 22rpx; color: var(--muted, #D2BC96); }
.err-card { border-color: var(--danger, #C0654A); }
.err-title { font-size: 32rpx; color: var(--danger, #C0654A); }
.err-text { margin-top: 8rpx; line-height: 1.6; }
.err-ops { display: flex; margin-top: 16rpx; }
.half { flex: 1; margin: 0 8rpx; }
.empty { display: flex; flex-direction: column; align-items: center; padding: 140rpx 0; }
.empty-face { font-size: 120rpx; color: var(--muted, #D2BC96); margin-bottom: 20rpx; }

/* 三列瘦长书架 */
.shelf { display: flex; flex-wrap: wrap; justify-content: flex-start; margin-top: 14rpx; }
.slot {
  width: 31.6%; margin-right: 1.4%; margin-bottom: 20rpx;
  display: flex; flex-direction: column; align-items: center;
  transition: transform 0.18s ease;
}
.slot:nth-child(3n) { margin-right: 0; }
.slot.dragging { opacity: 0.96; }

/* 主题变体：书架局部排版不同，排序 FLIP 读同一个 cols */
.shelf-sticker .slot { margin-bottom: 24rpx; }
.shelf-soft .slot, .shelf-journal .slot { position: relative; width: 48%; margin-right: 4%; margin-bottom: 44rpx; }
.shelf-soft .slot:nth-child(3n), .shelf-journal .slot:nth-child(3n) { margin-right: 4%; }
.shelf-soft .slot:nth-child(2n), .shelf-journal .slot:nth-child(2n) { margin-right: 0; }
.journal-head { width: 100%; display: flex; align-items: center; margin: 2rpx 0 18rpx; }
.journal-head-title { font-size: 30rpx; color: var(--ink-strong, #564549); transform: rotate(-1deg); }
.journal-head-line { flex: 1; height: 3rpx; margin-left: 16rpx; border-radius: 3rpx;
  background-color: var(--line, #6B5A5E); opacity: 0.5; }
.journal-index {
  position: absolute; left: -8rpx; top: 16rpx; z-index: 5;
  width: 42rpx; height: 42rpx; line-height: 42rpx; text-align: center;
  border-radius: 50%; background-color: var(--primary, #A54E70);
  color: var(--primary-ink, #FFF8F2); font-size: 20rpx; transform: rotate(-8deg);
}
.journal-note { font-size: 18rpx; color: var(--muted, #B9ABB0); transform: rotate(-1deg); }

.slot.sorting .nbc-stage { animation: shelf-breathe 1.6s ease-in-out infinite; }
@keyframes shelf-breathe {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(0.985); }
}

.sort-tip {
  position: fixed; left: 24rpx; right: 24rpx; bottom: 56rpx; z-index: 60;
  display: flex; align-items: center; justify-content: space-between;
  background-color: var(--card, #FFF7DE); border: 3rpx solid var(--primary, #9A6B45); border-radius: 24rpx;
  padding: 16rpx 22rpx;
  box-shadow: 0 8rpx 24rpx rgba(92, 64, 51, 0.16);
}
.sort-text { font-size: 24rpx; color: var(--primary, #9A6B45); }
.mini { font-size: 24rpx; padding: 8rpx 22rpx; }
.fab-plus { font-size: 64rpx; line-height: 1; color: var(--primary-ink, #FFFDF7); }
.deco-cloud { position: fixed; left: 10rpx; bottom: 120rpx; z-index: 1; pointer-events: none; }
.deco-heart { position: fixed; right: 40rpx; bottom: 240rpx; z-index: 1; pointer-events: none; }
.fab {
  position: fixed; right: 40rpx; bottom: 90rpx; z-index: 40;
  width: 110rpx; height: 110rpx; line-height: 100rpx; text-align: center;
  background-color: var(--primary, #9A6B45); color: var(--bg, #FDF9F0); font-size: 56rpx;
  border-radius: 45% 55% 48% 52% / 52% 48% 55% 45%;
  box-shadow: 0 6rpx 20rpx rgba(92, 64, 51, 0.3);
}
.mask {
  position: fixed; left: 0; top: 0; right: 0; bottom: 0; z-index: 900;
  background-color: rgba(60, 40, 30, 0.38);
  display: flex; align-items: flex-end;
}
.picker {
  width: 100%; background-color: var(--bg, #FDF9F0);
  border-radius: 34rpx 34rpx 0 0; padding: 28rpx 24rpx calc(50rpx + env(safe-area-inset-bottom));
  border-top: 3rpx solid var(--line, #C9B79A);
}
.picker-title { font-size: 32rpx; color: var(--ink, #6B4F3F); text-align: center; margin-bottom: 20rpx; }
.type-grid { display: flex; flex-wrap: wrap; }
.type-item { width: 25%; display: flex; flex-direction: column; align-items: center; margin-bottom: 24rpx; }
.type-label { margin-top: 8rpx; font-size: 23rpx; color: var(--ink, #6B4F3F); }

/* 单个本子的封面样式选择 */
.cover-mask {
  position: fixed; left: 0; top: 0; right: 0; bottom: 0; z-index: 940;
  background-color: rgba(60, 40, 30, 0.35);
  display: flex; align-items: flex-end;
}
.cover-panel {
  width: 100%; background-color: var(--dialog-bg, #FDF9F0);
  border-radius: 34rpx 34rpx 0 0; border-top: 3rpx solid var(--line, #C9B79A);
  padding: 30rpx 24rpx calc(40rpx + env(safe-area-inset-bottom));
}
.cover-panel-title { font-size: 32rpx; color: var(--ink, #6B4F3F); text-align: center; margin-bottom: 22rpx; }
.cover-panel-grid { display: flex; justify-content: space-between; }
.cover-panel-item { width: 30%; display: flex; flex-direction: column; align-items: center; }
.cover-panel-thumb { width: 100%; height: 190rpx; }
.cover-panel-item.on .cover-panel-thumb {
  background-color: rgba(255, 255, 255, 0.5);
  border-radius: 16rpx;
  box-shadow: 0 0 0 4rpx var(--primary, #8F5F3B);
}
.cover-panel-name { margin-top: 10rpx; font-size: 24rpx; color: var(--ink-soft, #9A7B5E); }
.cover-panel-item.on .cover-panel-name { color: var(--primary, #8F5F3B); }
</style>
