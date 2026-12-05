<template>
  <view class="page-root" :class="styleClass" :style="themeStyle">
    <ui-art group="pages" name="selftest"></ui-art>
    <view class="paper-lines" :style="wallpaperStyle"></view>
    <view class="wrap screen">
      <view class="st-head">
        <text class="st-sub">{{ passed }}/{{ results.length }} 通过</text>
      </view>
      <view class="st-item" v-for="(r, i) in results" :key="i" :class="{ bad: !r.ok }">
        <text class="st-mark">{{ r.ok ? '✓' : '✗' }}</text>
        <view class="st-body">
          <text class="st-name">{{ r.name }}</text>
          <text v-if="!r.ok && r.detail" class="st-detail">{{ r.detail }}</text>
        </view>
      </view>
      <view class="btn-hand" style="margin-top: 24rpx;" @click="run">重新跑一遍</view>
    </view>
  </view>
</template>

<script>
import { migrateV2, normalizeState } from '@/common/migrate.js'
import { sortTodos, sortByOccurredDesc } from '@/common/sort.js'
import { layoutRoute } from '@/common/route-layout.js'
import { searchState } from '@/common/search.js'
import { validateRecord, resolveOccurredAt, resolveTypeKey, defaultData } from '@/common/schema.js'
import { blocksToText } from '@/common/blocks.js'
import { composeISO } from '@/common/date.js'
import { toggleWalk, walkStateByDate, normalizeWeightRange, weightRangeOf } from '@/common/pet.js'
import { smoothSegments } from '@/common/chart.js'
import { drinkStats } from '@/common/drinks.js'
import { toggleToken } from '@/common/suggest.js'
import uiMixin from '@/common/ui-mixin.js'

import UiArt from '@/components/UiArt/UiArt.vue'

export default {
  components: { UiArt },
  mixins: [uiMixin],
  data() {
    return { results: [] }
  },
  computed: {
    passed() {
      return this.results.filter(function (r) { return r.ok }).length
    }
  },
  onShow() {
    this.syncTheme()
    this.run()
  },
  methods: {
    run() {
      const out = []
      function check(name, fn) {
        try {
          const res = fn()
          if (res === true) out.push({ name: name, ok: true })
          else out.push({ name: name, ok: false, detail: String(res || '断言失败') })
        } catch (e) {
          out.push({ name: name, ok: false, detail: String((e && e.message) || e) })
        }
      }

      const v2 = {
        entries: [
          { date: '2026-11-01', time: '09:30', text: 'A1', images: ['_doc/images/a.jpg'], mood: 'happy', createdAt: '2026-11-01T01:30:00.000Z' },
          { date: '2026-11-01', time: '21:00', text: 'A2', images: [], createdAt: '2026-11-01T13:00:00.000Z' },
          { date: '2026-11-02', time: '10:00', text: 'B1', images: [], createdAt: '2026-11-02T02:00:00.000Z' }
        ]
      }
      const m = migrateV2(v2)

      check('迁移：同一天多条合并成 2 条记录', function () { return m.state.records.length === 2 || m.state.records.length })
      check('迁移：生成 1 个日记本', function () { return m.state.notebooks.length === 1 && m.state.notebooks[0].type === 'diary' })
      check('迁移：文本 + 图片顺序保留', function () {
        const c = m.state.records[0].data.content
        return (c.length === 3 && c[0].t === 'text' && c[1].t === 'img' && c[2].t === 'text') || JSON.stringify(c)
      })
      check('迁移：旧心情进 legacy', function () { return (m.state.records[0].legacy || {}).mood === 'happy' })
      check('迁移：空输入不崩', function () { return migrateV2(null).state.records.length === 0 })
      check('归一化：幂等', function () { return normalizeState(m.state).records.length === 2 })

      const todos = [
        { id: 'a', occurredAt: '2026-01-01T00:00:00.000Z', createdAt: '2026-01-01T00:00:00.000Z', data: { done: false, due_at: '2026-03-01T00:00:00.000Z' } },
        { id: 'b', occurredAt: '2026-01-02T00:00:00.000Z', createdAt: '2026-01-02T00:00:00.000Z', data: { done: false, due_at: null } },
        { id: 'c', occurredAt: '2026-01-03T00:00:00.000Z', createdAt: '2026-01-03T00:00:00.000Z', data: { done: true, due_at: '2026-02-01T00:00:00.000Z' } },
        { id: 'd', occurredAt: '2026-01-04T00:00:00.000Z', createdAt: '2026-01-04T00:00:00.000Z', data: { done: false, due_at: '2026-02-01T00:00:00.000Z' } }
      ]
      check('待办排序：未完成在前、按截止日、无截止最后', function () {
        const ids = sortTodos(todos).map(function (r) { return r.id }).join('')
        return ids === 'dabc' || ids
      })
      check('倒序：最新在前', function () {
        const arr = sortByOccurredDesc([{ occurredAt: '2026-01-01T00:00:00.000Z' }, { occurredAt: '2026-02-01T00:00:00.000Z' }])
        return arr[0].occurredAt === '2026-02-01T00:00:00.000Z'
      })
      check('路线：5 个地点蛇形排布', function () {
        const lay = layoutRoute([
          { place: 'P1', arrived_at: '2026-01-01T01:00:00.000Z' },
          { place: 'P2', arrived_at: '2026-01-01T02:00:00.000Z' },
          { place: 'P3', arrived_at: '2026-01-01T03:00:00.000Z' },
          { place: 'P4', arrived_at: '2026-01-01T04:00:00.000Z' },
          { place: 'P5', arrived_at: '2026-01-01T05:00:00.000Z' }
        ], { width: 690, padding: 24, pinWidth: 260, pinHeight: 92, gapY: 56, columns: 2 })
        return (lay.pins.length === 5 && lay.segments.length === 4) || lay.pins.length
      })
      check('搜索：命中正文', function () {
        return searchState(m.state, 'A2').length === 1
      })
      check('校验：空日记报错', function () { return validateRecord('diary', {}).length === 2 })
      check('校验：待办合法', function () { return validateRecord('todo', { title: 'x', done: false }).length === 0 })
      check('校验：体重必填', function () {
        return validateRecord('pet', { subtype: 'weight', date: '2026-01-01T00:00:00.000Z', weight: null }, 'weight').length === 1
      })
      check('正文块转文本', function () {
        return blocksToText([{ t: 'text', v: 'x' }, { t: 'img', v: 'a' }, { t: 'text', v: 'y' }]) === 'x\ny'
      })
      check('日记时间按当地 0 点', function () {
        return resolveOccurredAt('diary', { date: '2026-11-01' }) === composeISO('2026-11-01', '00:00')
      })

      // ---- 2.1 新增：感想合并 / 遛狗切换 / 体重基线 / 奶茶统计 ----
      check('感想：老类型名映射到 review', function () {
        return resolveTypeKey('film') === 'review' && resolveTypeKey('music') === 'review'
      })
      check('感想：默认小分类是观后感', function () {
        return defaultData('review').subtype === 'film'
      })
      check('感想：听后感不需要日期', function () {
        return validateRecord('review', { subtype: 'music', name: '歌', rating: 3 }, 'music').length === 0
      })
      check('遛狗：点一下创建、再点切换', function () {
        const first = toggleWalk([], 'nb_t', '2026-12-01')
        if (first.records.length !== 1 || first.status !== 'walked') return first.status
        const second = toggleWalk(first.records, 'nb_t', '2026-12-01')
        if (second.status !== 'missed') return second.status
        const third = toggleWalk(second.records, 'nb_t', '2026-12-01')
        return third.status === 'walked' && walkStateByDate(third.records)['2026-12-01'] === 'walked'
      })
      check('体重：基线上下限写反会换过来', function () {
        const r = normalizeWeightRange(6, 4)
        return r && r.min === 4 && r.max === 6
      })
      check('体重：本子上的基线能读回来', function () {
        return weightRangeOf({ meta: { weightMin: 4, weightMax: 6 } }).max === 6
      })
      check('曲线：单调数据不过冲', function () {
        const segs = smoothSegments([{ x: 0, y: 10 }, { x: 10, y: 10 }, { x: 20, y: 30 }])
        return segs.length === 2 && segs.every(function (s) { return s.c1y >= 10 && s.c2y <= 30 })
      })
      check('奶茶：统计第一杯数与花费', function () {
        const st = drinkStats([
          { occurredAt: composeISO('2026-12-01', '10:00'), data: { name: 'A', shop: 'S', price: 10 } },
          { occurredAt: composeISO('2026-12-01', '11:00'), data: { name: 'A', shop: 'S', price: 12 } }
        ])
        return st.total === 2 && st.spend === 22 && st.byName[0].name === 'A'
      })
      check('历史复选：点两下拼成一句', function () {
        return toggleToken('一点点', '茶百道') === '一点点、茶百道'
      })

      this.results = out
    }
  }
}
</script>

<style>
.wrap { padding: 20rpx 24rpx; }
.st-head { display: flex; align-items: baseline; margin-bottom: 16rpx; }
.st-title { font-size: 36rpx; color: var(--ink, #6B4F3F); }
.st-sub { margin-left: 12rpx; font-size: 22rpx; color: var(--muted, #D2BC96); }
.st-item { display: flex; align-items: flex-start; padding: 12rpx 0; border-bottom: 2rpx dashed var(--line-soft, #EFE2CA); }
.st-mark { width: 40rpx; color: var(--green, #A5B494); font-size: 28rpx; }
.st-item.bad .st-mark { color: var(--danger, #C0654A); }
.st-body { flex: 1; }
.st-name { font-size: 26rpx; color: var(--ink, #6B4F3F); }
.st-detail { display: block; font-size: 22rpx; color: var(--danger, #C0654A); margin-top: 4rpx; }
</style>
