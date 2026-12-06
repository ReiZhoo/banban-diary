<template>
  <view class="page-root" :class="styleClass" :style="themeStyle">
    <ui-art group="pages" name="record"></ui-art>
    <view class="paper-lines" :style="wallpaperStyle"></view>
    <view class="wrap screen">
      <view v-if="!record" class="empty">
        <text class="muted">记录不在了</text>
      </view>
      <template v-else>
        <view class="rec-head">
          <text class="rec-sub">{{ typeName }} · {{ dateLabel }}</text>
        </view>

        <record-card :record="record" :notebook="notebook"></record-card>

        <view class="ops">
          <view class="btn-hand" @click="doExport">导出图片</view>
          <view class="btn-hand" @click="edit">编辑</view>
          <view class="btn-hand btn-hand-danger" @click="remove">删除</view>
        </view>
      </template>

      <export-canvas ref="exporter"></export-canvas>
      <app-ui ref="ui"></app-ui>
    </view>
  </view>
</template>

<script>
import { ensureReady, saveState } from '@/common/store.js'
import { fullLabel } from '@/common/schema.js'
import { shortDayText } from '@/common/card-helpers.js'
import { saveOrShareImage } from '@/common/share.js'
import { sortTodos, sortDayRecords, localDateOf } from '@/common/sort.js'
import uiMixin from '@/common/ui-mixin.js'

import RecordCard from '@/components/RecordCard/RecordCard.vue'
import ExportCanvas from '@/components/ExportCanvas/ExportCanvas.vue'
import AppUI from '@/components/AppUI/AppUI.vue'

import UiArt from '@/components/UiArt/UiArt.vue'

export default {
  components: { RecordCard, ExportCanvas, UiArt, 'app-ui': AppUI },
  mixins: [uiMixin],
  data() {
    return {
      recordId: '',
      state: null,
      record: null,
      notebook: null
    }
  },
  computed: {
    typeName() {
      if (!this.notebook) return ''
      const kind = (this.record && this.record.data && this.record.data.subtype) || this.notebook.kind
      return fullLabel(this.notebook.type, kind)
    },
    dateLabel() {
      return this.record ? shortDayText(this.record.occurredAt) : ''
    }
  },
  onLoad(query) {
    this.recordId = (query && query.recordId) || ''
  },
  onShow() {
    this.syncTheme()
    this.load()
  },
  methods: {
    load() {
      const self = this
      ensureReady().then(function (res) {
        if (!res || !res.ok) return
        self.state = res.state
        self.record = (res.state.records || []).filter(function (r) { return r.id === self.recordId })[0] || null
        if (!self.record) return
        self.notebook = (res.state.notebooks || []).filter(function (nb) { return nb.id === self.record.notebookId })[0] || null
        if (self.notebook) uni.setNavigationBarTitle({ title: self.notebook.title })
      })
    },
    edit() {
      if (!this.record) return
      uni.navigateTo({
        url: '/pages/editor/editor?notebookId=' + this.record.notebookId + '&recordId=' + this.record.id
      })
    },
    remove() {
      const self = this
      this.uiConfirm({
        title: '删掉这条记录吗？',
        content: '删了就找不回来啦',
        confirmText: '删掉',
        cancelText: '再想想',
        danger: true
      }).then(function (ok) {
        if (!ok) return
        const st = self.state
        st.records = st.records.filter(function (r) { return r.id !== self.recordId })
        saveState(st).then(function () {
          self.uiToast('已删除')
          setTimeout(function () { uni.navigateBack() }, 350)
        })
      })
    },
    doExport() {
      if (!this.record || !this.notebook) return
      // 待办的导出例外：导出整张清单，而不是这一条
      if (this.notebook.type === 'todo') {
        this.exportTodoList()
        return
      }
      // 日记：导出当天所有记录拼成的一张图
      if (this.notebook.type === 'diary') {
        this.exportDiaryDay()
        return
      }
      const self = this
      this.uiLoading('正在生成图片')
      this.$refs.exporter.exportRecord(this.record, this.notebook).then(function (path) {
        self.uiHideLoading()
        saveOrShareImage(path)
      }).catch(function (e) {
        self.uiHideLoading()
        self.uiAlert({ title: '导出失败', content: String((e && e.message) || e) })
      })
    },
    exportDiaryDay() {
      const self = this
      const day = localDateOf(this.record)
      const list = (this.state.records || []).filter(function (r) {
        return r.notebookId === self.record.notebookId && localDateOf(r) === day
      })
      const sorted = sortDayRecords(list)
      if (!sorted.length) sorted.push(this.record)
      this.uiLoading('正在生成图片')
      this.$refs.exporter.exportDay(sorted, this.notebook).then(function (path) {
        self.uiHideLoading()
        saveOrShareImage(path)
      }).catch(function (e) {
        self.uiHideLoading()
        self.uiAlert({ title: '导出失败', content: String((e && e.message) || e) })
      })
    },
    exportTodoList() {
      const self = this
      const all = sortTodos(((this.state && this.state.records) || []).filter(function (r) {
        return r.notebookId === self.notebook.id
      }))
      if (!all.length) {
        this.uiToast('清单还是空的')
        return
      }
      this.uiSheet({
        title: '导出哪一类',
        items: [{ label: '只导未完成' }, { label: '只导已完成' }, { label: '全部' }]
      }).then(function (idx) {
        if (idx < 0) return
        let list = all.slice()
        if (idx === 0) list = list.filter(function (r) { return !(r.data && r.data.done) })
        if (idx === 1) list = list.filter(function (r) { return !!(r.data && r.data.done) })
        if (!list.length) {
          self.uiToast('这一类没有任务')
          return
        }
        self.uiLoading('正在生成清单')
        self.$refs.exporter.exportTodoList(list, self.notebook).then(function (path) {
          self.uiHideLoading()
          saveOrShareImage(path)
        }).catch(function (e) {
          self.uiHideLoading()
          self.uiAlert({ title: '导出失败', content: String((e && e.message) || e) })
        })
      })
    }
  }
}
</script>

<style>
.wrap { padding: 20rpx 24rpx 60rpx; }
.rec-head { display: flex; align-items: baseline; margin-bottom: 8rpx; }
.rec-title { font-size: 32rpx; color: var(--ink, #6B4F3F); }
.rec-sub { margin-left: 12rpx; font-size: 21rpx; color: var(--muted, #D2BC96); }
.ops { display: flex; margin-top: 26rpx; }
.ops .btn-hand { flex: 1; margin: 0 8rpx; font-size: 28rpx; }
.empty { display: flex; justify-content: center; padding: 200rpx 0; }
</style>
