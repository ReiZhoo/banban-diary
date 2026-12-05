<template>
  <view class="card-route">
    <view class="route-head">
      <text class="route-title">{{ d.title || firstPlaceName }}</text>
      <text class="route-count" v-if="places.length">{{ places.length }} 个地点</text>
    </view>

    <view v-if="hasGrid && !thumb" class="route-grid" :style="{ height: gridLayout.height + 'rpx' }">
      <view
        v-for="(s, i) in routeSegments()"
        :key="'w' + i"
        class="seg"
        :style="segStyle(s)"
      ></view>
      <view
        v-for="p in gridLayout.pins"
        :key="'gp' + p.index"
        class="gpin"
        :style="gpinStyle(p)"
        @click="openPin(p.index)"
      >
        <view class="gdot"></view>
        <text class="gname">{{ p.place.place }}</text>
      </view>
    </view>
    <scroll-view v-else-if="thumb" class="route-compact" scroll-x="true" :show-scrollbar="false">
      <view class="rc-item" v-for="(p, i) in places" :key="i">
        <view class="rc-dot"></view>
        <text class="rc-name">{{ p.place }}</text>
        <text class="rc-time">{{ shortDayText(p.arrived_at) }}</text>
      </view>
    </scroll-view>

    <view v-else class="route-canvas" :style="{ height: layout.height + 'rpx' }">
      <view
        v-for="(s, i) in layout.segments"
        :key="'s' + i"
        class="seg"
        :style="segStyle(s)"
      ></view>
      <view
        class="pin"
        v-for="(p, i) in layout.pins"
        :key="'p' + i"
        :style="pinStyle(p)"
        @click="openPin(p.index)"
      >
        <view class="pin-dot"></view>
        <view class="pin-body">
          <text class="pin-name">{{ p.place.place }}</text>
          <text class="pin-time">{{ shortDayText(p.place.arrived_at) }} {{ timeText(p.place.arrived_at) }}</text>
        </view>
      </view>
    </view>

    <view v-if="selected" class="pin-mask" @click="closePin">
      <view class="pin-detail" @click.stop="noop">
        <view class="pd-title">{{ selected.place }}</view>
        <view class="pd-time">{{ fullTimeText(selected.arrived_at) }}</view>
        <view class="pd-row" v-if="hasText(moneyText(selected.cost))">
          <text class="pd-label">花费</text>
          <text class="pd-value">{{ moneyText(selected.cost) }}</text>
        </view>
        <view class="pd-row" v-if="hasText(selected.duration)">
          <text class="pd-label">停留</text>
          <text class="pd-value">{{ numberText(selected.duration) }} 分钟</text>
        </view>
        <view class="pd-row" v-if="ratingOf(selected.recommend) > 0">
          <text class="pd-label">推荐</text>
          <rating-stars :value="ratingOf(selected.recommend)" readonly></rating-stars>
        </view>
        <view class="pd-photos" v-if="selected.photos && selected.photos.length">
          <image
            v-for="(ph, i) in selected.photos"
            :key="i"
            class="pd-photo"
            :src="srcOf(ph)"
            mode="aspectFill"
          ></image>
        </view>
        <block-view v-if="hasBlocks(selected.guide)" :value="selected.guide"></block-view>
        <view class="pd-reviews" v-if="selected.reviews && selected.reviews.length">
          <view class="pd-review" v-for="(r, i) in selected.reviews" :key="i">
            <text class="pd-review-label">{{ r.label }}</text>
            <text class="pd-review-text">{{ r.text }}</text>
          </view>
        </view>
        <view class="btn-hand pd-close" @click="closePin">收起</view>
      </view>
    </view>
  </view>
</template>

<script>
import cardMixin from '@/common/card-mixin.js'
import { layoutRoute } from '@/common/route-layout.js'
import { resolvePath } from '@/common/store.js'

const OPT = { width: 690, padding: 24, pinWidth: 260, pinHeight: 92, gapY: 56, columns: 2 }

import BlockView from '@/components/BlockView/BlockView.vue'
import RatingStars from '@/components/RatingStars/RatingStars.vue'

export default {
  components: { BlockView, RatingStars },
  name: 'RouteCard',
  mixins: [cardMixin],
  data() {
    return { selectedIndex: -1 }
  },
  computed: {
    places() {
      const list = (this.d.places || []).slice()
      list.sort(function (a, b) {
        return new Date(a.arrived_at || 0).getTime() - new Date(b.arrived_at || 0).getTime()
      })
      return list
    },
    hasGrid() {
      return this.places.length > 0 && this.places.length <= 49
    },
    gridLayout() {
      const W = 690
      const pad = 12
      const cols = 7
      const items = []
      let maxCol = 0
      let maxRow = 0
      this.places.forEach(function (p, i) {
        const raw = (p.grid === undefined || p.grid === null) ? i : Number(p.grid)
        const g = Math.max(0, Math.min(48, isNaN(raw) ? i : raw))
        const col = g % cols
        const row = Math.floor(g / cols)
        maxCol = Math.max(maxCol, col)
        maxRow = Math.max(maxRow, row)
        items.push({ index: i, col: col, row: row, place: p })
      })
      const usedCols = maxCol + 1
      const usedRows = maxRow + 1
      const cell = (W - pad * 2) / usedCols
      const pins = items.map(function (it) {
        return { index: it.index, x: pad + it.col * cell, y: pad + it.row * cell, place: it.place }
      })
      const segments = []
      for (let i = 1; i < pins.length; i++) {
        segments.push({
          x1: pins[i - 1].x + cell / 2,
          y1: pins[i - 1].y + cell / 2,
          x2: pins[i].x + cell / 2,
          y2: pins[i].y + cell / 2
        })
      }
      return { pins: pins, segments: segments, height: pad * 2 + usedRows * cell, cellW: cell, cellH: cell, usedCols: usedCols, usedRows: usedRows }
    },
    firstPlaceName() {
      return this.places.length ? this.places[0].place : '旅行'
    },
    layout() {
      return layoutRoute(this.places, OPT)
    },
    selected() {
      if (this.selectedIndex < 0) return null
      return this.places[this.selectedIndex] || null
    }
  },
  methods: {
    srcOf(rel) { return resolvePath(rel) },
    noop() {},
    openPin(i) { this.selectedIndex = i },
    closePin() { this.selectedIndex = -1 },
    gpinStyle(p) {
      const w = 88
      const h = 54
      return {
        left: (p.x + this.gridLayout.cellW / 2 - w / 2) + 'rpx',
        top: (p.y + this.gridLayout.cellH / 2 - 18) + 'rpx',
        width: w + 'rpx',
        height: h + 'rpx'
      }
    },
    pinStyle(p) {
      return {
        left: p.x + 'rpx',
        top: p.y + 'rpx',
        width: OPT.pinWidth + 'rpx',
        height: OPT.pinHeight + 'rpx'
      }
    },
    routeSvg() {
      const W = 690
      const H = this.gridLayout.height
      let d = ''
      this.gridLayout.segments.forEach(function (s, si) {
        const dx = s.x2 - s.x1
        const dy = s.y2 - s.y1
        const len = Math.sqrt(dx * dx + dy * dy) || 1
        const nx = -dy / len
        const ny = dx / len
        const steps = 22
        for (let k = 0; k <= steps; k++) {
          const t = k / steps
          const off = Math.sin(t * Math.PI * 3 + (si % 2 ? Math.PI : 0)) * 15 * Math.sin(Math.PI * t)
          const x = s.x1 + dx * t + nx * off
          const y = s.y1 + dy * t + ny * off
          d += (k === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1)
        }
      })
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '"><path d="' + d + '" fill="none" stroke="#7C9464" stroke-width="3" stroke-dasharray="9 8" stroke-linecap="round"/></svg>'
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
    },
    routeSegments() {
      const verts = []
      this.gridLayout.segments.forEach(function (s, si) {
        const dx = s.x2 - s.x1
        const dy = s.y2 - s.y1
        const len = Math.sqrt(dx * dx + dy * dy) || 1
        const nx = -dy / len
        const ny = dx / len
        const sign = si % 2 === 0 ? 1 : -1
        const A = si % 2 === 0 ? 44 : 26
        function at (t, off) {
          return { x: s.x1 + dx * t + nx * off, y: s.y1 + dy * t + ny * off }
        }
        if (si === 0) verts.push({ x: s.x1, y: s.y1 })
        verts.push(at(1 / 3, A * sign))
        verts.push(at(2 / 3, -A * sign))
        verts.push({ x: s.x2, y: s.y2 })
      })
      const n = verts.length
      const pts = []
      const steps = 8
      for (let i = 0; i < n - 1; i++) {
        const p0 = verts[Math.max(0, i - 1)]
        const p1 = verts[i]
        const p2 = verts[i + 1]
        const p3 = verts[Math.min(n - 1, i + 2)]
        for (let k = 0; k < steps; k++) {
          const t = k / steps
          const t2 = t * t
          const t3 = t2 * t
          const f = function (a, b, c, d) {
            return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
          }
          pts.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) })
        }
      }
      pts.push(verts[n - 1])
      const out = []
      for (let i = 1; i < pts.length; i++) {
        out.push({ x1: pts[i - 1].x, y1: pts[i - 1].y, x2: pts[i].x, y2: pts[i].y })
      }
      return out
    },    waveSegments() {
      const out = []
      this.gridLayout.segments.forEach(function (s, si) {
        const dx = s.x2 - s.x1
        const dy = s.y2 - s.y1
        const len = Math.sqrt(dx * dx + dy * dy) || 1
        const nx = -dy / len
        const ny = dx / len
        const steps = 18
        const pts = []
        for (let k = 0; k <= steps; k++) {
          const t = k / steps
          const off = Math.sin(t * Math.PI * 3 + (si % 2 ? Math.PI : 0)) * 16 * Math.sin(Math.PI * t)
          pts.push({ x: s.x1 + dx * t + nx * off, y: s.y1 + dy * t + ny * off })
        }
        for (let k = 1; k <= steps; k++) {
          out.push({ x1: pts[k - 1].x, y1: pts[k - 1].y, x2: pts[k].x, y2: pts[k].y })
        }
      })
      return out
    },
    curveParts() {
      const parts = []
      this.gridLayout.segments.forEach(function (s, si) {
        const dx = s.x2 - s.x1
        const dy = s.y2 - s.y1
        const len = Math.sqrt(dx * dx + dy * dy) || 1
        const angle = Math.atan2(dy, dx) * 180 / Math.PI
        const n = 2
        for (let k = 0; k < n; k++) {
          parts.push({
            x: s.x1 + dx * (k / n),
            y: s.y1 + dy * (k / n),
            w: len / n,
            angle: angle,
            flip: (si + k) % 2 === 1,
            h: [74, 96][(si + k) % 2]
          })
        }
      })
      return parts
    },
    curveStyle(p) {
      return {
        left: p.x + 'rpx',
        top: p.y + 'rpx',
        width: p.w + 'rpx',
        transform: 'rotate(' + p.angle + 'deg)'
      }
    },
    segStyle(s) {
      const dx = s.x2 - s.x1
      const dy = s.y2 - s.y1
      const len = Math.sqrt(dx * dx + dy * dy)
      const angle = Math.atan2(dy, dx) * 180 / Math.PI
      return {
        left: s.x1 + 'rpx',
        top: s.y1 + 'rpx',
        width: len + 'rpx',
        transform: 'rotate(' + angle + 'deg)'
      }
    }
  }
}
</script>

<style>
.card-route {
  margin: 20rpx 0; background-color: #FBFDF7;
  border: 3rpx solid #CBD6BF; border-radius: 30rpx 12rpx 28rpx 14rpx / 14rpx 28rpx 12rpx 30rpx;
  padding: 22rpx 16rpx;
}
.route-head { display: flex; justify-content: space-between; align-items: baseline; padding: 0 8rpx; }
.route-title { font-size: 34rpx; color: var(--ink, #5F6B4F); }
.route-count { font-size: 22rpx; color: var(--green, #A5B494); }
.route-canvas { position: relative; margin-top: 16rpx; }
.seg {
  position: absolute; height: 0; border-top: 3rpx dashed var(--green, #A5B494); transform-origin: 0 0;
  opacity: 0.8;
}
.pin {
  position: absolute; display: flex; align-items: center;
  background-color: #F2F7EC; border: 3rpx solid var(--green, #A5B494);
  border-radius: 26rpx 10rpx 24rpx 12rpx / 12rpx 24rpx 10rpx 26rpx;
  padding: 10rpx 14rpx;
}
.pin-dot { width: 14rpx; height: 14rpx; border-radius: 50%; background-color: var(--danger, #C0654A); margin-right: 10rpx; flex-shrink: 0; }
.pin-body { display: flex; flex-direction: column; overflow: hidden; }
.pin-name { font-size: 26rpx; color: #4F5B41; }
.pin-time { font-size: 20rpx; color: #9AA88B; }
.route-compact { margin-top: 10rpx; }
.rc-item { display: flex; align-items: center; padding: 6rpx 0; }
.rc-dot { width: 12rpx; height: 12rpx; border-radius: 50%; background-color: var(--danger, #C0654A); margin-right: 12rpx; }
.rc-name { flex: 1; font-size: 26rpx; color: #4F5B41; }
.rc-time { font-size: 21rpx; color: var(--green, #A5B494); }
.pin-mask {
  position: fixed; left: 0; top: 0; right: 0; bottom: 0; z-index: 999;
  background-color: rgba(60, 40, 30, 0.35);
  display: flex; align-items: center; justify-content: center;
}
.pin-detail {
  width: 640rpx; max-height: 80%; background-color: var(--bg, #FDF9F0);
  border: 3rpx solid var(--green, #A5B494); border-radius: 30rpx; padding: 26rpx;
  overflow-y: auto;
}
.pd-title { font-size: 36rpx; color: #4F5B41; }
.pd-time { font-size: 23rpx; color: #9AA88B; margin-top: 4rpx; }
.pd-row { display: flex; align-items: center; margin-top: 10rpx; }
.pd-label { font-size: 23rpx; color: var(--green, #A5B494); width: 90rpx; }
.pd-value { font-size: 26rpx; color: #6B5A47; }
.pd-photos { display: flex; flex-wrap: wrap; margin-top: 12rpx; }
.pd-photo { width: 180rpx; height: 180rpx; border-radius: 12rpx; margin: 0 10rpx 10rpx 0; border: 2rpx solid #CBD6BF; }
.pd-reviews { margin-top: 10rpx; }
.pd-review { margin-top: 8rpx; }
.pd-review-label { font-size: 23rpx; color: var(--danger, #C0654A); }
.pd-review-text { display: block; font-size: 26rpx; color: #6B5A47; }
.pd-close { margin-top: 20rpx; }
.route-compact { white-space: nowrap; }
.route-compact .rc-item { display: inline-block; width: 190rpx; margin-right: 12rpx; padding: 14rpx 16rpx; vertical-align: top; white-space: normal; border: 2rpx solid var(--line-soft, #EFE2CA); border-radius: 16rpx; background-color: var(--card-soft, #FFFDF4); }
.route-compact .rc-name { display: block; flex: none; font-size: 26rpx; margin-top: 6rpx; }
.route-compact .rc-time { display: block; font-size: 21rpx; margin-top: 2rpx; }
.route-grid { position: relative; width: 100%; margin-top: 10rpx; }
.gpin { position: absolute; display: flex; flex-direction: column; align-items: center; z-index: 3; }
.gdot { width: 16rpx; height: 16rpx; border-radius: 50%; background-color: var(--danger, #C0654A); border: 2rpx solid #fff; box-shadow: 0 1rpx 3rpx rgba(90,60,40,.25); }
.gname { font-size: 18rpx; color: #4F5B41; margin-top: 4rpx; max-width: 88rpx; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.curve { position: absolute; height: 0; transform-origin: 0 0; }
.curve-arc {
  position: absolute; left: 0; width: 100%;
  border-top: 3rpx dashed var(--green, #A5B494);
  border-radius: 50% 50% 0 0 / 100% 100% 0 0;
  opacity: 0.85;
}
.curve { position: absolute; height: 0; transform-origin: 0 0; }

</style>
