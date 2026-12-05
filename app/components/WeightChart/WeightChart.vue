<template>
  <view class="chart-box">
    <view class="chart-head">
      <text class="chart-title">体重曲线</text>
      <text class="chart-range" v-if="range">基线 {{ range.min }}–{{ range.max }} kg</text>
      <text class="chart-range" v-else>还没设基线</text>
    </view>
    <canvas class="chart" :canvas-id="canvasId" :style="{ width: chartW + 'px', height: chartH + 'px' }"></canvas>
    <view class="legend" v-if="series.length > 1">
      <view class="legend-item" v-for="(s, i) in series" :key="i">
        <view class="legend-dot" :style="{ backgroundColor: colorOf(i) }"></view>
        <text class="legend-text">{{ s.name }}</text>
      </view>
    </view>
  </view>
</template>

<script>
import { axisRange, smoothSegments } from '@/common/chart.js'

const COLORS = ['#E09A66', '#A5B494', '#9A6B45', '#8FA7C2', '#C0654A', '#C0A87E']
let uid = 0

export default {
  name: 'WeightChart',
  props: {
    series: { type: Array, default: function () { return [] } },
    range: { type: Object, default: function () { return null } }
  },
  data() {
    uid += 1
    return { chartW: 320, chartH: 220, canvasId: 'weightChart_' + uid }
  },
  watch: {
    series() { this.draw() },
    range() { this.draw() }
  },
  mounted() {
    const info = uni.getSystemInfoSync()
    this.chartW = Math.max(260, info.windowWidth - uni.upx2px(96))
    this.draw()
  },
  methods: {
    colorOf(i) { return COLORS[i % COLORS.length] },
    dashLine(ctx, x1, y1, x2, y2, dash, gap) {
      const step = dash + gap
      let x = x1
      while (x < x2) {
        const end = Math.min(x + dash, x2)
        ctx.beginPath()
        ctx.moveTo(x, y1)
        ctx.lineTo(end, y1)
        ctx.stroke()
        x += step
      }
    },
    draw() {
      const self = this
      const ctx = uni.createCanvasContext(this.canvasId, this)
      const W = this.chartW
      const H = this.chartH
      const padL = 38
      const padR = 16
      const padT = 18
      const padB = 30
      ctx.clearRect(0, 0, W, H)

      const all = []
      this.series.forEach(function (s) {
        (s.points || []).forEach(function (p) { all.push(p) })
      })
      if (!all.length && !this.range) {
        ctx.setFillStyle('#D2BC96')
        ctx.setFontSize(13)
        ctx.fillText('还没有体重记录', W / 2 - 50, H / 2)
        ctx.draw()
        return
      }

      const range = this.range && isFinite(this.range.min) && isFinite(this.range.max) ? this.range : null
      const yValues = all.map(function (p) { return p.v })
      if (range) {
        yValues.push(range.min)
        yValues.push(range.max)
      }
      const yr = axisRange(yValues, range)
      let minX = Infinity
      let maxX = -Infinity
      all.forEach(function (p) {
        if (p.t < minX) minX = p.t
        if (p.t > maxX) maxX = p.t
      })
      if (!all.length) {
        minX = Date.now() - 30 * 86400000
        maxX = Date.now()
      }
      if (maxX === minX) { maxX += 86400000; minX -= 86400000 }
      const innerW = W - padL - padR
      const innerH = H - padT - padB

      function xOf(t) { return padL + ((t - minX) / (maxX - minX)) * innerW }
      function yOf(v) { return padT + (1 - (v - yr.min) / (yr.max - yr.min)) * innerH }

      // 横向网格
      ctx.setStrokeStyle('#EFE2CA')
      ctx.setLineWidth(1)
      for (let i = 0; i <= 3; i++) {
        const y = padT + (i / 3) * innerH
        ctx.beginPath()
        ctx.moveTo(padL, y)
        ctx.lineTo(W - padR, y)
        ctx.stroke()
      }

      // 纵轴刻度
      ctx.setFillStyle('#C9B79A')
      ctx.setFontSize(10)
      for (let i = 0; i <= 3; i++) {
        const v = yr.max - (i / 3) * (yr.max - yr.min)
        const y = padT + (i / 3) * innerH
        ctx.fillText(String(Math.round(v * 10) / 10), 4, y + 3)
      }

      // 基线：两条横向虚线 + 浅色区间带
      if (range) {
        const top = yOf(range.max)
        const bottom = yOf(range.min)
        ctx.setFillStyle('rgba(165,180,148,0.10)')
        ctx.fillRect(padL, top, innerW, Math.max(1, bottom - top))
        ctx.setStrokeStyle('#A5B494')
        ctx.setLineWidth(1.6)
        this.dashLine(ctx, padL, top, W - padR, top, 7, 6)
        this.dashLine(ctx, padL, bottom, W - padR, bottom, 7, 6)
        ctx.setFillStyle('#8FA07F')
        ctx.setFontSize(10)
        ctx.fillText('上限 ' + range.max, W - padR - 56, Math.max(top - 4, 10))
        ctx.fillText('下限 ' + range.min, W - padR - 56, Math.min(bottom + 12, H - padB + 10))
      }

      this.series.forEach(function (s, si) {
        const pts = (s.points || []).slice().sort(function (a, b) { return a.t - b.t })
        if (!pts.length) return
        const color = COLORS[si % COLORS.length]
        const mapped = pts.map(function (p) { return { x: xOf(p.t), y: yOf(p.v) } })
        ctx.setStrokeStyle(color)
        ctx.setLineWidth(2.4)
        ctx.setLineJoin('round')
        ctx.setLineCap('round')
        ctx.beginPath()
        ctx.moveTo(mapped[0].x, mapped[0].y)
        const segs = smoothSegments(mapped)
        segs.forEach(function (seg) {
          ctx.bezierCurveTo(seg.c1x, seg.c1y, seg.c2x, seg.c2y, seg.x2, seg.y2)
        })
        if (!segs.length) ctx.lineTo(mapped[0].x, mapped[0].y)
        ctx.stroke()
        ctx.setFillStyle(color)
        mapped.forEach(function (p) {
          ctx.beginPath()
          ctx.arc(p.x, p.y, 3, 0, Math.PI * 2)
          ctx.fill()
        })
      })

      // 首尾日期
      ctx.setFillStyle('#C9B79A')
      ctx.setFontSize(10)
      function dateLabel(t) {
        const d = new Date(t)
        return (d.getMonth() + 1) + '月' + d.getDate() + '日'
      }
      ctx.fillText(dateLabel(minX), padL, H - 8)
      ctx.fillText(dateLabel(maxX), W - padR - 44, H - 8)

      ctx.draw()
      self.$forceUpdate()
    }
  }
}
</script>

<style>
.chart-box { margin: 16rpx 0; background-color: var(--card-soft, #FFFDF4); border: 3rpx solid var(--muted, #D2BC96); border-radius: 24rpx; padding: 16rpx; }
.chart-head { display: flex; align-items: baseline; justify-content: space-between; padding: 0 8rpx 6rpx; }
.chart-title { font-size: 24rpx; color: var(--primary, #9A6B45); }
.chart-range { font-size: 20rpx; color: var(--green, #A5B494); }
.chart { display: block; }
.legend { display: flex; flex-wrap: wrap; margin-top: 10rpx; }
.legend-item { display: flex; align-items: center; margin-right: 18rpx; }
.legend-dot { width: 14rpx; height: 14rpx; border-radius: 50%; margin-right: 8rpx; }
.legend-text { font-size: 21rpx; color: var(--ink, #6B4F3F); }
</style>
