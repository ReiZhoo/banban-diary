<template>
  <view class="page-root" :class="styleClass" :style="themeStyle">
    <ui-art group="pages" name="notebook"></ui-art>
    <view class="paper-lines" :style="wallpaperStyle"></view>

    <!-- 自绘顶栏：搜索 / 设置图标与本子标题同一行（pages.json 已设 navigationStyle: custom） -->
    <view class="nav-custom">
      <view class="nav-row">
        <icon-btn type="back" @select="goBack"></icon-btn>
        <view class="nb-thumb"><notebook-cover :notebook="notebook" :theme="theme" mode="mini" :show-name="false" :show-count="false"></notebook-cover></view>
        <view class="nb-title-box">
          <text class="nb-title">{{ notebook ? notebook.title : '本子' }}</text>
          <text class="nb-sub">{{ headLabel }} · {{ records.length }} 条</text>
        </view>
        <icon-btn type="search" @select="goSearch"></icon-btn>
        <icon-btn type="more" @select="goSettings"></icon-btn>
      </view>
    </view>

    <view class="wrap screen">

      <!-- 奶茶：记录 / 统计 -->
      <view v-if="type === 'drink'" class="tabs">
        <view class="tab" :class="{ on: drinkTab === 'list' }" @click="drinkTab = 'list'">记录</view>
        <view class="tab" :class="{ on: drinkTab === 'stats' }" @click="drinkTab = 'stats'">统计</view>
      </view>

      <view v-if="listMode === 'checkin'" class="tabs">
        <view class="tab" :class="{ on: tab === 'walk' }" @click="tab = 'walk'">打卡</view>
        <view class="tab" :class="{ on: tab === 'weight' }" @click="tab = 'weight'">体重</view>
        <view class="tab" :class="{ on: tab === 'status' }" @click="tab = 'status'">状态卡</view>
      </view>

      <!-- 奶茶统计 -->
      <template v-if="type === 'drink' && drinkTab === 'stats'">
        <drink-stats :records="records"></drink-stats>
      </template>

      <!-- 日历（日记 / 宠物打卡） -->
      <template v-if="listMode === 'calendar' || (listMode === 'checkin' && tab === 'walk')">
        <view class="cal-card">
        <month-calendar
          :year="year"
          :month="month"
          :marks="marks"
          :selected="selectedDate"
          :interactive="listMode === 'checkin'"
          @prev="prevMonth"
          @next="nextMonth"
          @select="onCalendarSelect"
        />
        </view>
        <view class="cal-hint muted" v-if="listMode === 'calendar'">点日期写当天日记，画圈的日子有记录</view>
        <view class="cal-hint muted" v-else>点日期直接切换「遛了 / 没遛」，绿圈是遛了，灰圈是没遛</view>

        <view v-if="selectedDate" class="day-box">
          <view class="day-head">
            <text class="day-title">{{ selectedDate }}</text>
            <view class="flex1"></view>
            <view class="btn-hand mini" v-if="type === 'diary' && dayRecords.length" @click="exportDay">导出当天</view>
            <view class="btn-hand mini" @click="addRecord">＋ 记一条</view>
          </view>
          <view v-if="!dayRecords.length" class="empty small">
            <text class="muted">{{ listMode === 'calendar' ? '这一天还没写，点右上角记一条' : '这一天还没有打卡' }}</text>
          </view>
          <view
            class="day-item"
            v-for="(r, i) in dayRecords"
            :key="r.id"
            @click="onDayRecordTap(r)"
            @longpress.stop="onDayRecordLongPress(r)"
          >
            <record-card :record="r" :notebook="notebook" :tape-index="i"></record-card>
          </view>
          <!-- 宠物页的记录卡点一下直接进编辑，长按删掉，这里给一句能发现的手势提示 -->
          <view class="day-tip muted" v-if="listMode === 'checkin' && dayRecords.length">点一下编辑 · 长按删除</view>
        </view>
      </template>

      <!-- 宠物体重 -->
      <template v-if="listMode === 'checkin' && tab === 'weight'">
        <weight-chart :series="weightSeries" :range="weightRange"></weight-chart>

        <view class="range-box">
          <view class="range-head">
            <text class="range-title">体重基线（理想区间）</text>
            <text class="range-state" v-if="weightRange">{{ weightRange.min }}–{{ weightRange.max }} kg</text>
            <text class="range-state off" v-else>未设置</text>
          </view>
          <view class="range-row">
            <input class="range-input" type="digit" :value="rangeDraft.min" placeholder="下限" @input="onRangeInput('min', $event)" />
            <text class="range-tilde">~</text>
            <input class="range-input" type="digit" :value="rangeDraft.max" placeholder="上限" @input="onRangeInput('max', $event)" />
            <text class="range-unit">kg</text>
            <view class="btn-hand mini range-save" @click="saveRange">保存</view>
          </view>
          <text class="muted range-tip">图上两条横虚线就是区间，曲线落在中间说明体重正常</text>
        </view>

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
        <view v-for="r in weightRecords" :key="r.id" @click="onRecordTap(r)">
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
        <view v-for="r in statusRecords" :key="r.id" @click="onRecordTap(r)">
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

      <!-- 一行一条（观后感票 / 书签 / 播放器） -->
      <template v-if="listMode === 'rows'">
        <view v-if="!thumbList.length" class="empty">
          <text class="empty-face">▤</text>
          <text class="muted">这个本子还是空的，点右下角 ＋ 记一条</text>
        </view>
        <view class="row-cell" v-for="r in thumbList" :key="r.id" @click="onRecordTap(r)">
          <record-card :record="r" :notebook="notebook"></record-card>
        </view>
      </template>

      <!-- 缩略图倒序（奶茶 / 购物 / 食谱 / 旅行 / 自定义） -->
      <template v-if="listMode === 'thumbs' && !(type === 'drink' && drinkTab === 'stats')">
        <view v-if="!thumbList.length" class="empty">
          <text class="empty-face">▤</text>
          <text class="muted">这个本子还是空的，点右下角 ＋ 记一条</text>
        </view>
        <view class="masonry">
          <view class="mcol" v-for="(col, ci) in thumbCols" :key="'mc' + ci">
            <view class="cell" v-for="r in col" :key="r.id" :data-id="r.id" @click="onRecordTap(r)">
              <record-card :record="r" :notebook="notebook" mode="thumb"></record-card>
            </view>
          </view>
        </view>
      </template>

      <export-canvas ref="exporter"></export-canvas>
      <app-ui ref="ui"></app-ui>
    </view>
    <view class="fab" :class="'fab-ic-' + type" v-if="!(type === 'drink' && drinkTab === 'stats')" @click="addRecord"><text v-if="!hasFabIcon" class="fab-plus">＋</text></view>
  </view>
</template>

<script>
import { ensureReady, saveState } from '@/common/store.js'
import { getType, fullLabel, kindLabel } from '@/common/schema.js'
import { sortTodos, sortByOccurredDesc, filterByDate, localDateOf, sortDayRecords } from '@/common/sort.js'
import { shiftMonth, todayStr } from '@/common/date.js'
import { saveOrShareImage } from '@/common/share.js'
import { walkStateByDate, toggleWalk, weightRangeOf, normalizeWeightRange, weightPointsOf, WALKED } from '@/common/pet.js'
import { coverOfNotebook } from '@/common/covers.js'
import { assignColumns } from '@/common/masonry.js'
import { FAB_ICONS } from '@/common/fab-icons.js'
import uiMixin from '@/common/ui-mixin.js'
import { staticFileUrl } from '@/common/appearance.js'

import MonthCalendar from '@/components/MonthCalendar/MonthCalendar.vue'
import RecordCard from '@/components/RecordCard/RecordCard.vue'
import NoteListCard from '@/components/NoteListCard/NoteListCard.vue'
import WeightChart from '@/components/WeightChart/WeightChart.vue'
import DrinkStats from '@/components/DrinkStats/DrinkStats.vue'
import ExportCanvas from '@/components/ExportCanvas/ExportCanvas.vue'
import IconBtn from '@/components/IconBtn/IconBtn.vue'
import NotebookCover from '@/components/NotebookCover/NotebookCover.vue'
import AppUI from '@/components/AppUI/AppUI.vue'

import UiArt from '@/components/UiArt/UiArt.vue'

export default {
  components: { MonthCalendar, RecordCard, NoteListCard, WeightChart, DrinkStats, ExportCanvas, IconBtn, NotebookCover, UiArt, 'app-ui': AppUI },
  mixins: [uiMixin],
  data() {
    return {
      notebookId: '',
      state: null,
      notebook: null,
      records: [],
      loaded: false,
      year: new Date().getFullYear(),
      month: new Date().getMonth(),
      selectedDate: todayStr(),
      tab: 'walk',
      drinkTab: 'list',
      compareIds: [],
      rangeDraft: { min: '', max: '' },
      longPressedAt: 0,
      thumbCols: [[], []]
    }
  },
  computed: {
    type() {
      return this.notebook ? this.notebook.type : 'custom'
    },
    // 新建图标走「类名 + CSS 背景图」：路径由编译期解析，运行时不做任何图片路径计算。
    // 之前用 inline style 塞 base64（style 过长整段失效）、用 -webkit-mask（合成层丢失）、
    // 用 <image :src>（组件在 fixed 容器里不渲染）三种画法，在安卓 WebView 上都表现为
    // 「图标看不见但点击正常」。现在这条路径不依赖上述任何机制。
    hasFabIcon() {
      return !!FAB_ICONS[this.type]
    },
    typeLabel() {
      return fullLabel(this.type, this.notebook ? this.notebook.kind : '')
    },
    headLabel() {
      if (!this.notebook) return ''
      if (this.type === 'review' && this.notebook.kind) return kindLabel(this.type, this.notebook.kind)
      return this.typeLabel
    },
    cover() {
      const nb = this.notebook
      return coverOfNotebook(nb)
    },
    listMode() {
      return getType(this.type).list
    },
    marks() {
      const marks = {}
      if (this.listMode === 'checkin') {
        const states = walkStateByDate(this.records)
        const self = this
        Object.keys(states).forEach(function (d) {
          marks[d] = {
            state: states[d],
            colors: [states[d] === WALKED ? '#A5B494' : '#C4B8A8']
          }
        })
        return marks
      }
      const self = this
      this.records.forEach(function (r) {
        const d = localDateOf(r)
        if (!marks[d]) marks[d] = { colors: [] }
        if (marks[d].colors.indexOf('#9A6B45') < 0) marks[d].colors.push('#9A6B45')
      })
      return marks
    },
    dayRecords() {
      if (!this.selectedDate) return []
      return sortDayRecords(filterByDate(this.records, this.selectedDate))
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
    weightRange() {
      return weightRangeOf(this.notebook)
    },
    weightSeries() {
      const series = []
      series.push({
        name: this.notebook ? this.notebook.title : '本子',
        points: this.weightPoints(this.notebookId)
      })
      const self = this
      this.compareIds.forEach(function (id) {
        const nb = (self.state.notebooks || []).filter(function (n) { return n.id === id })[0]
        if (!nb) return
        series.push({ name: nb.title, points: self.weightPoints(id) })
      })
      return series
    }
  },
  onLoad(query) {
    this.notebookId = (query && query.notebookId) || ''
  },
  onShow() {
    this.syncTheme()
    this.load()
  },
  watch: {
    thumbList: {
      immediate: true,
      handler() {
        this.layoutThumbs()
      }
    }
  },
  methods: {
    // 两列瀑布流：先按估算高度分配，渲染后用真实高度再平衡一次，
    // 这样「一短一长一短」时第二张短卡会补在第一列下面，而不是留一大片空。
    layoutThumbs() {
      const self = this
      const list = this.thumbList
      this.thumbCols = assignColumns(list, function (r) { return self.estimateThumbWeight(r) })
      this.$nextTick(function () { self.measureThumbs() })
    },
    measureThumbs() {
      const self = this
      const list = this.thumbList
      if (!list.length) return
      const query = uni.createSelectorQuery().in(this)
      query.selectAll('.masonry .cell').boundingClientRect(function (rects) {
        if (!rects || !rects.length) return
        const byId = {}
        rects.forEach(function (rc) {
          const id = rc.dataset && rc.dataset.id ? rc.dataset.id : rc.id
          if (id) byId[id] = rc.height
        })
        self.thumbCols = assignColumns(list, function (r) {
          return byId[r.id] || self.estimateThumbWeight(r)
        })
      }).exec()
    },
    estimateThumbWeight(r) {
      const d = (r && r.data) || {}
      if (this.type === 'shopping') {
        let w = 150 + ((d.items || []).length * 70)
        if (d.note && d.note.length) w += 40
        return w
      }
      if (d.content && d.content.length) return 160 + (d.content.length * 24)
      return 220
    },
    load() {
      const self = this
      ensureReady().then(function (res) {
        if (!res || !res.ok) {
          self.uiToast('数据读取失败')
          return
        }
        self.state = res.state
        self.notebook = (res.state.notebooks || []).filter(function (nb) { return nb.id === self.notebookId })[0] || null
        if (!self.notebook) {
          self.uiToast('本子不存在了')
          setTimeout(function () { uni.navigateBack() }, 400)
          return
        }
        self.records = (res.state.records || []).filter(function (r) { return r.notebookId === self.notebookId })
        self.loaded = true
        if (!self.selectedDate) self.selectedDate = todayStr()
        const rng = weightRangeOf(self.notebook)
        self.rangeDraft = {
          min: rng ? String(rng.min) : '',
          max: rng ? String(rng.max) : ''
        }
        uni.setNavigationBarTitle({ title: self.notebook.title })
      }).catch(function () {
        self.uiToast('数据读取失败')
      })
    },
    weightPoints(nbId) {
      if (!this.state) return []
      const recs = (this.state.records || []).filter(function (r) { return r.notebookId === nbId })
      return weightPointsOf(recs)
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
      if (this.listMode === 'checkin') {
        this.toggleWalkDay(date)
        return
      }
    },
    // 点日历格子直接切换「遛了 / 没遛」，不用进编辑页
    toggleWalkDay(date) {
      const self = this
      const res = toggleWalk(this.state.records, this.notebookId, date)
      const st = this.state
      st.records = res.records
      saveState(st).then(function () {
        self.load()
        self.uiToast(res.status === WALKED ? '已标记遛了' : '已标记没遛')
      }).catch(function () {
        self.uiToast('标记失败')
      })
    },
    deleteRecordById(r) {
      const self = this
      this.uiConfirm({
        title: '删掉这条记录吗？',
        content: '删了就找不回来啦',
        confirmText: '删掉',
        cancelText: '再想想',
        danger: true
      }).then(function (ok) {
        if (!ok || !self.state) return
        self.state.records = self.state.records.filter(function (x) { return x.id !== r.id })
        saveState(self.state).then(function () {
          self.uiToast('已删除')
          // 删完要重新取数据，否则列表里还留着这条（之前只在重进页面时才消失）
          self.load()
        }).catch(function () {
          self.uiToast('删除失败')
        })
      })
    },
    // 宠物页：点记录直接进编辑页（不再先过一道只读详情）
    onDayRecordTap(r) {
      if (this.justLongPressed()) return
      if (this.listMode === 'checkin') {
        this.openEditor({ recordId: r.id })
        return
      }
      this.openRecord(r)
    },
    onDayRecordLongPress(r) {
      this.longPressedAt = Date.now()
      this.deleteRecordById(r)
    },
    // 长按之后如果系统又补发一次 click，别顺手把编辑页推开
    justLongPressed() {
      return this.longPressedAt && Date.now() - this.longPressedAt < 700
    },
    onRecordTap(r) {
      if (this.type === 'pet') this.openEditRecord(r)
      else this.openRecord(r)
    },
    openEditRecord(r) {
      uni.navigateTo({ url: '/pages/editor/editor?notebookId=' + this.notebookId + '&recordId=' + r.id })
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
      if (this.type === 'review') return this.openEditor({ date: this.selectedDate, kind: this.notebook.kind })
      this.openEditor({ date: this.selectedDate })
    },
    addWeight() { this.openEditor({ subtype: 'weight' }) },
    addStatus() { this.openEditor({ subtype: 'status' }) },
    openEditor(extra) {
      let url = '/pages/editor/editor?notebookId=' + this.notebookId
      if (extra && extra.recordId) url += '&recordId=' + extra.recordId
      if (extra && extra.date) url += '&date=' + extra.date
      if (extra && extra.subtype) url += '&subtype=' + extra.subtype
      if (extra && extra.kind) url += '&subtype=' + extra.kind
      uni.navigateTo({ url: url })
    },
    onRangeInput(which, e) {
      this.rangeDraft[which] = e.detail.value
    },
    saveRange() {
      const self = this
      const rng = normalizeWeightRange(this.rangeDraft.min, this.rangeDraft.max)
      if (!rng) {
        self.uiToast('上下限要填两个不同的数')
        return
      }
      const st = this.state
      st.notebooks.forEach(function (nb) {
        if (nb.id !== self.notebookId) return
        nb.meta = Object.assign({}, nb.meta || {}, { weightMin: rng.min, weightMax: rng.max })
      })
      saveState(st).then(function () {
        self.load()
        self.uiToast('基线已保存')
      }).catch(function () {
        self.uiToast('保存失败')
      })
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
    exportDay() {
      const self = this
      if (!this.dayRecords.length) {
        this.uiToast('这一天还没有记录')
        return
      }
      this.uiLoading('正在生成图片')
      this.$refs.exporter.exportDay(this.dayRecords, this.notebook).then(function (path) {
        self.uiHideLoading()
        saveOrShareImage(path)
      }).catch(function (e) {
        self.uiHideLoading()
        self.uiAlert({ title: '导出失败', content: String((e && e.message) || e) })
      })
    },
    exportTodo() {
      const self = this
      if (!this.records.length) {
        this.uiToast('清单还是空的')
        return
      }
      this.uiSheet({
        title: '导出哪一类',
        items: [{ label: '只导未完成' }, { label: '只导已完成' }, { label: '全部' }]
      }).then(function (idx) {
        if (idx < 0) return
        let list = self.todoList.slice()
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
    },
    goBack() { uni.navigateBack({ delta: 1 }) },
    goSearch() { uni.navigateTo({ url: '/pages/search/search' }) },
    goSettings() { uni.navigateTo({ url: '/pages/settings/settings' }) }
  }
}
</script>

<style>
@import "../../common/fab-icons.css";

.wrap { padding: 34rpx 24rpx 300rpx; }

/* 自绘顶栏：整条与原生导航栏同高同色，图标与标题在同一行 */
.cal-card { background-color: rgba(255, 253, 247, 0.94); border: 3rpx solid var(--line-soft, #EFE2CA); border-radius: 24rpx; padding: 16rpx 14rpx 10rpx; box-shadow: 0 6rpx 18rpx rgba(92, 64, 51, 0.10); }
.nav-custom {
  position: sticky; top: 0; z-index: 50;
  background-color: var(--nav-bg, #8A5A3C);
  padding-top: calc(var(--status-bar-height, 44rpx) + 26rpx);
}
.nav-row {
  display: flex; align-items: center;
  min-height: 120rpx; padding: 0 20rpx 18rpx;
}
.nav-custom .ic-glass {
  border-color: var(--nav-ink, #FFF7DE);
  background-color: transparent;
}
.nav-custom .ic-handle { background-color: var(--nav-ink, #FFF7DE); }
.nav-custom .ic-dot { background-color: var(--nav-ink, #FFF7DE); }
.nav-custom .ic-back { border-color: var(--nav-ink, #FFF7DE); }

.nb-thumb { width: 92rpx; height: 92rpx; flex-shrink: 0; margin: 0 12rpx 0 4rpx; display: flex; align-items: center; justify-content: center; }
.nb-thumb .nbc-stage { width: 84rpx !important; }
.nb-thumb .nbc-board { height: 84rpx !important; }
.nb-mark {
  width: 72rpx; height: 72rpx; line-height: 68rpx; text-align: center;
  border: 3rpx solid var(--muted, #D2BC96); border-radius: 22rpx 34rpx 20rpx 30rpx / 30rpx 20rpx 34rpx 22rpx;
  font-size: 32rpx; margin-left: 4rpx; margin-right: 14rpx; flex-shrink: 0;
}
.nb-title-box { display: flex; flex-direction: column; flex: 1; min-width: 0; overflow: hidden; }
.nb-title {
  font-size: 32rpx; color: var(--nav-ink, #FFF7DE);
  overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
}
.nb-sub { font-size: 20rpx; color: var(--nav-ink, #FFF7DE); opacity: 0.72; margin-top: 2rpx; }
.flex1 { flex: 1; }
.top-btn {
  width: 58rpx; height: 58rpx; line-height: 54rpx; text-align: center;
  border: 3rpx solid var(--muted, #D2BC96); color: var(--primary, #9A6B45); font-size: 26rpx;
  border-radius: 40% 60% 55% 45% / 50% 45% 60% 50%;
}
.tabs { display: flex; justify-content: center; margin: 6rpx 0 14rpx; }
.tab {
  padding: 10rpx 30rpx; margin: 0 10rpx; font-size: 27rpx; color: var(--primary, #9A6B45);
  border: 3rpx solid var(--muted, #D2BC96); border-radius: 24rpx 10rpx 22rpx 12rpx / 12rpx 22rpx 10rpx 24rpx;
}
.tab.on { background-color: var(--primary, #9A6B45); color: var(--bg, #FDF9F0); border-color: var(--primary, #9A6B45); }
.cal-hint { text-align: center; margin-top: 10rpx; }
.day-box { margin-top: 18rpx; }
.day-tip { text-align: center; font-size: 20rpx; margin-top: 12rpx; }
.day-head { display: flex; align-items: center; margin-top: 18rpx; }
.day-title { font-size: 30rpx; color: var(--primary, #9A6B45); }
.mini { font-size: 24rpx; padding: 8rpx 22rpx; }
.empty { display: flex; flex-direction: column; align-items: center; padding: 120rpx 0; }
.empty.small { padding: 40rpx 0; }
.empty-face { font-size: 110rpx; color: var(--muted, #D2BC96); margin-bottom: 18rpx; }
.masonry { display: flex; justify-content: space-between; align-items: flex-start; }
.mcol { width: 48.5%; }
.cell { width: 100%; margin-bottom: 20rpx; overflow: hidden; }
.row-cell { margin-bottom: 6rpx; }
.todo-box { margin-top: 16rpx; background-color: var(--card-soft, #FFFDF4); border: 3rpx solid var(--line-soft, #EFE2CA); border-radius: 24rpx; overflow: hidden; }
.todo-tip { text-align: center; margin-top: 14rpx; }
.export-btn { margin-top: 20rpx; }
.compare { margin: 10rpx 0; }
.compare-title { font-size: 24rpx; color: var(--green, #A5B494); }
.chips { display: flex; flex-wrap: wrap; margin-top: 8rpx; }
.chip {
  font-size: 23rpx; color: var(--primary, #9A6B45); border: 3rpx solid var(--muted, #D2BC96);
  border-radius: 20rpx; padding: 6rpx 20rpx; margin: 0 12rpx 10rpx 0;
}
.chip.on { background-color: var(--green, #A5B494); color: var(--card-soft, #FFFDF4); border-color: var(--green, #A5B494); }

/* 体重基线 */
.range-box {
  margin: 14rpx 0 6rpx; padding: 16rpx 18rpx;
  background-color: var(--card-soft, #FBFDF4); border: 3rpx dashed #CBD6BF; border-radius: 20rpx;
}
.range-head { display: flex; align-items: baseline; justify-content: space-between; }
.range-title { font-size: 24rpx; color: var(--green, #7C8C6C); }
.range-state { font-size: 22rpx; color: var(--green, #A5B494); }
.range-state.off { color: var(--muted, #C4B8A8); }
.range-row { display: flex; align-items: center; margin-top: 12rpx; }
.range-input {
  width: 150rpx; height: 76rpx; line-height: 76rpx; text-align: center;
  background-color: var(--card-soft, #FFFDF4); border: 3rpx solid #CBD6BF; border-radius: 14rpx;
  font-size: 30rpx; color: var(--ink, #5F6B4F);
}
.range-tilde { margin: 0 12rpx; color: var(--green, #A5B494); }
.range-unit { margin-left: 8rpx; font-size: 23rpx; color: var(--green, #A5B494); }
.range-save { margin-left: auto; border-color: var(--green, #A5B494); color: var(--green, #7C8C6C); }
.range-tip { display: block; font-size: 20rpx; margin-top: 8rpx; }

.fab {
  position: fixed; right: 12rpx; bottom: 12rpx; z-index: 9999;
  width: 180rpx; height: 180rpx; display: flex; align-items: center; justify-content: center;
  background-color: transparent; background-repeat: no-repeat;
  background-position: center center; background-size: contain;
  border-radius: 0;
  box-shadow: none;
}
.fab-plus { font-size: 110rpx; line-height: 1; color: var(--primary, #9A6B45); }
</style>
