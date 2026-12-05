<template>
  <view class="page-root">
    <view class="paper-lines"></view>
    <view class="wrap screen">

      <view class="nb-head">
        <view class="nb-mark" :style="{ backgroundColor: cover.bg, color: cover.ink, borderColor: cover.ink }">{{ cover.mark }}</view>
        <view class="nb-title-box">
          <text class="nb-sub">{{ typeLabel }} · {{ records.length }} 条</text>
        </view>
        <view class="flex1"></view>
        <view class="top-btn" @click="goSearch">搜</view>
      </view>

      <view v-if="listMode === 'checkin'" class="tabs">
        <view class="tab" :class="{ on: tab === 'walk' }" @click="tab = 'walk'">打卡</view>
        <view class="tab" :class="{ on: tab === 'weight' }" @click="tab = 'weight'">体重</view>
        <view class="tab" :class="{ on: tab === 'status' }" @click="tab = 'status'">状态卡</view>
      </view>

      <!-- 日历（日记 / 宠物打卡） -->
      <template v-if="listMode === 'calendar' || (listMode === 'checkin' && tab === 'walk')">
        <month-calendar
          :year="year"
          :month="month"
          :marks="marks"
          @prev="prevMonth"
          @next="nextMonth"
          @select="onCalendarSelect"
        />
        <view class="cal-hint muted" v-if="listMode === 'calendar'">点日期写当天日记，画圈的日子有记录</view>
        <view class="cal-hint muted" v-else>点日期看当天的打卡</view>

        <view v-if="selectedDate" class="day-box">
          <view class="day-head">
            <text class="day-title">{{ selectedDate }}</text>
            <view class="flex1"></view>
            <view class="btn-hand mini" @click="addRecord">＋ 记一条</view>
          </view>
          <view v-if="!dayRecords.length" class="empty small">
            <text class="muted">{{ listMode === 'calendar' ? '这一天还没写，点右上角记一条' : '这一天还没有打卡' }}</text>
          </view>
          <view v-for="r in dayRecords" :key="r.id" @click="openRecord(r)">
            <record-card :record="r" :notebook="notebook"></record-card>
          </view>
        </view>
      </template>

      <!-- 宠物体重 -->
      <template v-if="listMode === 'checkin' && tab === 'weight'">
        <weight-chart :series="weightSeries"></weight-chart>
        <view v-if="otherPets.length" class="compare">
          <text class="compare-title">对比本子</text>
          <view class="chips">
            <view
              class="chip"
              v-for="nb in otherPets"
              :key="nb.id"
              :class="{ on: compareIds.indexOf(nb.id) >= 0 }"
              @click="toggleCompare(nb.id)"
            >{{ nb.title }}</view>
          </view>
        </view>
        <view class="day-head">
          <text class="day-title">体重记录</text>
          <view class="flex1"></view>
          <view class="btn-hand mini" @click="addWeight">＋ 记体重</view>
        </view>
        <view v-if="!weightRecords.length" class="empty small"><text class="muted">还没有体重记录</text></view>
        <view v-for="r in weightRecords" :key="r.id" @click="openRecord(r)">
          <record-card :record="r" :notebook="notebook"></record-card>
        </view>
      </template>

      <!-- 宠物状态卡 -->
      <template v-if="listMode === 'checkin' && tab === 'status'">
        <view class="day-head">
          <text class="day-title">最近状态</text>
          <view class="flex1"></view>
          <view class="btn-hand mini" @click="addStatus">＋ 更新状态</view>
        </view>
        <view v-if="!statusRecords.length" class="empty small"><text class="muted">还没有状态卡</text></view>
        <view v-for="r in statusRecords" :key="r.id" @click="openRecord(r)">
          <record-card :record="r" :notebook="notebook"></record-card>
        </view>
      </template>

      <!-- 待办 -->
      <template v-if="listMode === 'todo'">
        <view class="todo-box">
          <view v-if="!todoList.length" class="empty small"><text class="muted">还没有任务，点右下角 ＋ 加一条</text></view>
          <note-list-card
            v-for="r in todoList"
            :key="r.id"
            :record="r"
            :notebook="notebook"
            @open="openRecord"
            @toggle="toggleTodo"
          ></note-list-card>
        </view>
        <view class="todo-tip muted">点勾选框切换完成；完成的任务会变淡排到后面</view>
        <view class="btn-hand export-btn" @click="exportTodo">导出清单图片</view>
      </template>

      <!-- 缩略图倒序 -->
      <template v-if="listMode === 'thumbs'">
        <view v-if="!thumbList.length" class="empty">
          <text class="empty-face">▤</text>
          <text class="muted">这个本子还是空的，点右下角 ＋ 记一条</text>
        </view>
        <view class="grid2">
          <view class="cell" v-for="r in thumbList" :key="r.id" @click="openRecord(r)">
            <record-card :record="r" :notebook="notebook" mode="thumb"></record-card>
          </view>
        </view>
      </template>

      <view class="fab" @click="addRecord">＋</view>
      <export-canvas ref="exporter"></export-canvas>
    </view>
  </view>
</template>

<script>
import { ensureReady, saveState } from '@/common/store.js'
import { getType, typeLabel as labelOfType } from '@/common/schema.js'
import { sortTodos, sortByOccurredDesc, filterByDate, localDateOf } from '@/common/sort.js'
import { shiftMonth, todayStr } from '@/common/date.js'
import { saveOrShareImage } from '@/common/share.js'

import MonthCalendar from '@/components/MonthCalendar/MonthCalendar.vue'
import RecordCard from '@/components/RecordCard/RecordCard.vue'
import NoteListCard from '@/components/NoteListCard/NoteListCard.vue'
import WeightChart from '@/components/WeightChart/WeightChart.vue'
import ExportCanvas from '@/components/ExportCanvas/ExportCanvas.vue'

export default {
  components: { MonthCalendar, RecordCard, NoteListCard, WeightChart, ExportCanvas },
  data() {
    return {
      notebookId: '',
      state: null,
      notebook: null,
      records: [],
      loaded: false,
      year: new Date().getFullYear(),
      month: new Date().getMonth(),
      selectedDate: '',
      tab: 'walk',
      compareIds: []
    }
  },
  computed: {
    type() {
      return this.notebook ? this.notebook.type : 'custom'
    },
    typeLabel() {
      return labelOfType(this.type)
    },
    cover() {
      return getType(this.type).cover
    },
    listMode() {
      return getType(this.type).list
    },
    marks() {
      const marks = {}
      const self = this
      this.records.forEach(function (r) {
        if (self.listMode === 'checkin' && (!r.data || r.data.subtype !== 'walk')) return
        const d = localDateOf(r)
        if (!marks[d]) marks[d] = { colors: [] }
        const color = self.listMode === 'checkin' ? '#A5B494' : '#9A6B45'
        if (marks[d].colors.indexOf(color) < 0) marks[d].colors.push(color)
      })
      return marks
    },
    dayRecords() {
      if (!this.selectedDate) return []
      return filterByDate(this.records, this.selectedDate).slice().sort(function (a, b) {
        return new Date(a.occurredAt || 0).getTime() - new Date(b.occurredAt || 0).getTime()
      })
    },
    todoList() {
      return sortTodos(this.records)
    },
    thumbList() {
      return sortByOccurredDesc(this.records)
    },
    weightRecords() {
      return this.records.filter(function (r) { return r.data && r.data.subtype === 'weight' && r.data.weight !== null && r.data.weight !== undefined && r.data.weight !== '' })
    },
    statusRecords() {
      return this.records.filter(function (r) { return r.data && r.data.subtype === 'status' })
    },
    otherPets() {
      if (!this.state) return []
      const self = this
      return (this.state.notebooks || []).filter(function (nb) {
        return nb.type === 'pet' && nb.id !== self.notebookId
      })
    },
    weightSeries() {
      const series = []
      series.push({
        name: this.notebook ? this.notebook.title : '本子',
        points: this.pointsOf(this.notebookId)
      })
      const self = this
      this.compareIds.forEach(function (id) {
        const nb = (self.state.notebooks || []).filter(function (n) { return n.id === id })[0]
        if (!nb) return
        series.push({ name: nb.title, points: self.pointsOf(id) })
      })
      return series
    }
  },
  onLoad(query) {
    this.notebookId = (query && query.notebookId) || ''
  },
  onShow() {
    this.load()
  },
  methods: {
    load() {
      const self = this
      ensureReady().then(function (res) {
        if (!res || !res.ok) {
          uni.showToast({ title: '数据读取失败', icon: 'none' })
          return
        }
        self.state = res.state
        self.notebook = (res.state.notebooks || []).filter(function (nb) { return nb.id === self.notebookId })[0] || null
        if (!self.notebook) {
          uni.showToast({ title: '本子不存在了', icon: 'none' })
          setTimeout(function () { uni.navigateBack() }, 400)
          return
        }
        self.records = (res.state.records || []).filter(function (r) { return r.notebookId === self.notebookId })
        self.loaded = true
        if (!self.selectedDate) self.selectedDate = todayStr()
        uni.setNavigationBarTitle({ title: self.notebook.title })
      }).catch(function () {
        uni.showToast({ title: '数据读取失败', icon: 'none' })
      })
    },
    pointsOf(nbId) {
      if (!this.state) return []
      const out = []
      ;(this.state.records || []).forEach(function (r) {
        if (r.notebookId !== nbId) return
        if (!r.data) return
        // 体重曲线与状态卡共用数据源：两种情况都进曲线
        const isWeight = r.data.subtype === 'weight'
        const isStatus = r.data.subtype === 'status'
        if (!isWeight && !isStatus) return
        const v = Number(r.data.weight)
        if (!isFinite(v) || r.data.weight === null || r.data.weight === '') return
        const t = new Date(r.data.date || r.occurredAt || 0).getTime()
        if (!isFinite(t)) return
        out.push({ t: t, v: v })
      })
      out.sort(function (a, b) { return a.t - b.t })
      return out
    },
    prevMonth() {
      const m = shiftMonth(this.year, this.month, -1)
      this.year = m.year
      this.month = m.month
    },
    nextMonth() {
      const m = shiftMonth(this.year, this.month, 1)
      this.year = m.year
      this.month = m.month
    },
    onCalendarSelect(date) {
      this.selectedDate = date
      if (this.listMode === 'calendar') {
        const hit = filterByDate(this.records, date)[0]
        if (hit) this.openRecord(hit)
        else this.openEditor({ date: date })
      }
    },
    openRecord(r) {
      uni.navigateTo({ url: '/pages/record/record?recordId=' + r.id })
    },
    addRecord() {
      if (this.listMode === 'checkin') {
        if (this.tab === 'weight') return this.addWeight()
        if (this.tab === 'status') return this.addStatus()
        return this.openEditor({ subtype: 'walk', date: this.selectedDate })
      }
      if (this.listMode === 'todo') return this.openEditor({})
      this.openEditor({ date: this.selectedDate })
    },
    addWeight() { this.openEditor({ subtype: 'weight' }) },
    addStatus() { this.openEditor({ subtype: 'status' }) },
    openEditor(extra) {
      let url = '/pages/editor/editor?notebookId=' + this.notebookId
      if (extra && extra.date) url += '&date=' + extra.date
      if (extra && extra.subtype) url += '&subtype=' + extra.subtype
      uni.navigateTo({ url: url })
    },
    toggleTodo(r) {
      const self = this
      const next = !(r.data && r.data.done)
      const st = this.state
      st.records.forEach(function (x) {
        if (x.id === r.id) {
          x.data.done = next
          x.updatedAt = new Date().toISOString()
        }
      })
      saveState(st).then(function () { self.load() })
    },
    toggleCompare(id) {
      const i = this.compareIds.indexOf(id)
      if (i >= 0) this.compareIds.splice(i, 1)
      else this.compareIds.push(id)
    },
    exportTodo() {
      const self = this
      if (!this.records.length) {
        uni.showToast({ title: '清单还是空的', icon: 'none' })
        return
      }
      uni.showActionSheet({
        itemList: ['只导未完成', '只导已完成', '全部'],
        success(res) {
          let list = self.todoList.slice()
          if (res.tapIndex === 0) list = list.filter(function (r) { return !(r.data && r.data.done) })
          if (res.tapIndex === 1) list = list.filter(function (r) { return !!(r.data && r.data.done) })
          if (!list.length) {
            uni.showToast({ title: '这一类没有任务', icon: 'none' })
            return
          }
          uni.showLoading({ title: '正在生成清单' })
          self.$refs.exporter.exportTodoList(list, self.notebook).then(function (path) {
            uni.hideLoading()
            saveOrShareImage(path)
          }).catch(function (e) {
            uni.hideLoading()
            uni.showModal({ title: '导出失败', content: String((e && e.message) || e), showCancel: false })
          })
        }
      })
    },
    goSearch() { uni.navigateTo({ url: '/pages/search/search' }) }
  }
}
</script>

<style>
.wrap { padding: 20rpx 24rpx 180rpx; }
.nb-head { display: flex; align-items: center; margin-bottom: 12rpx; }
.nb-mark {
  width: 80rpx; height: 80rpx; line-height: 76rpx; text-align: center;
  border: 3rpx solid #D2BC96; border-radius: 22rpx 34rpx 20rpx 30rpx / 30rpx 20rpx 34rpx 22rpx;
  font-size: 34rpx; margin-right: 16rpx;
}
.nb-title-box { display: flex; flex-direction: column; }
.nb-title { font-size: 36rpx; color: #6B4F3F; }
.nb-sub { font-size: 21rpx; color: #D2BC96; margin-top: 2rpx; }
.flex1 { flex: 1; }
.top-btn {
  width: 58rpx; height: 58rpx; line-height: 54rpx; text-align: center;
  border: 3rpx solid #D2BC96; color: #9A6B45; font-size: 26rpx;
  border-radius: 40% 60% 55% 45% / 50% 45% 60% 50%;
}
.tabs { display: flex; justify-content: center; margin: 6rpx 0 14rpx; }
.tab {
  padding: 10rpx 30rpx; margin: 0 10rpx; font-size: 27rpx; color: #9A6B45;
  border: 3rpx solid #D2BC96; border-radius: 24rpx 10rpx 22rpx 12rpx / 12rpx 22rpx 10rpx 24rpx;
}
.tab.on { background-color: #9A6B45; color: #FDF9F0; border-color: #9A6B45; }
.cal-hint { text-align: center; margin-top: 10rpx; }
.day-box { margin-top: 18rpx; }
.day-head { display: flex; align-items: center; margin-top: 18rpx; }
.day-title { font-size: 30rpx; color: #9A6B45; }
.mini { font-size: 24rpx; padding: 8rpx 22rpx; }
.empty { display: flex; flex-direction: column; align-items: center; padding: 120rpx 0; }
.empty.small { padding: 40rpx 0; }
.empty-face { font-size: 110rpx; color: #D2BC96; margin-bottom: 18rpx; }
.grid2 { display: flex; flex-wrap: wrap; justify-content: space-between; }
.cell { width: 48.5%; margin-bottom: 20rpx; overflow: hidden; }
.todo-box { margin-top: 16rpx; background-color: #FFFDF4; border: 3rpx solid #EFE2CA; border-radius: 24rpx; overflow: hidden; }
.todo-tip { text-align: center; margin-top: 14rpx; }
.export-btn { margin-top: 20rpx; }
.compare { margin: 10rpx 0; }
.compare-title { font-size: 24rpx; color: #A5B494; }
.chips { display: flex; flex-wrap: wrap; margin-top: 8rpx; }
.chip {
  font-size: 23rpx; color: #9A6B45; border: 3rpx solid #D2BC96;
  border-radius: 20rpx; padding: 6rpx 20rpx; margin: 0 12rpx 10rpx 0;
}
.chip.on { background-color: #A5B494; color: #FFFDF4; border-color: #A5B494; }
.fab {
  position: fixed; right: 40rpx; bottom: 70rpx;
  width: 110rpx; height: 110rpx; line-height: 100rpx; text-align: center;
  background-color: #9A6B45; color: #FDF9F0; font-size: 56rpx;
  border-radius: 45% 55% 48% 52% / 52% 48% 55% 45%;
  box-shadow: 0 6rpx 20rpx rgba(92, 64, 51, 0.3);
}
</style>
