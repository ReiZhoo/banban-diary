<template>
  <view class="chart-box">
    <canvas class="chart" canvas-id="weightChart" :style="{ width: chartW + 'px', height: chartH + 'px' }"></canvas>
    <view class="legend" v-if="series.length > 1">
      <view class="legend-item" v-for="(s, i) in series" :key="i">
        <view class="legend-dot" :style="{ backgroundColor: colorOf(i) }"></view>
        <text class="legend-text">{{ s.name }}</text>
      </view>
    </view>
  </view>
</template>

<script>
const COLORS = ['#E09A66', '#A5B494', '#9A6B45', '#8FA7C2', '#C0654A', '#C0A87E']

export default {
  name: 'WeightChart',
  props: {
    series: { type: Array, default: function () { return [] } }
  },
  data() {
    return { chartW: 320, chartH: 220 }
  },
  watch: {
    series() { this.draw() }
  },
  mounted() {
    const info = uni.getSystemInfoSync()
    this.chartW = Math.max(260, info.windowWidth - uni.upx2px(96))
    this.draw()
  },
  methods: {
    colorOf(i) { return COLORS[i % COLORS.length] },
    draw() {
      const self = this
      const ctx = uni.createCanvasContext('weightChart', this)
      const W = this.chartW
      const H = this.chartH
      const padL = 34
      const padR = 14
      const padT = 16
      const padB = 26
      ctx.clearRect(0, 0, W, H)

      const all = []
      this.series.forEach(function (s) {
        (s.points || []).forEach(function (p) { all.push(p) })
      })
      if (!all.length) {
        ctx.setFillStyle('#D2BC96')
        ctx.setFontSize(13)
        ctx.fillText('还没有体重记录', W / 2 - 48, H / 2)
        ctx.draw()
        return
      }

      let minY = Infinity
      let maxY = -Infinity
      let minX = Infinity
      let maxX = -Infinity
      all.forEach(function (p) {
        if (p.v < minY) minY = p.v
        if (p.v > maxY) maxY = p.v
        if (p.t < minX) minX = p.t
        if (p.t > maxX) maxX = p.t
      })
      if (maxY === minY) { maxY += 1; minY -= 1 }
      if (maxX === minX) { maxX += 86400000; minX -= 86400000 }

      function xOf(t) {
        return padL + ((t - minX) / (maxX - minX)) * (W - padL - padR)
      }
      function yOf(v) {
        return padT + (1 - (v - minY) / (maxY - minY)) * (H - padT - padB)
      }

      // 网格
      ctx.setStrokeStyle('#EFE2CA')
      ctx.setLineWidth(1)
      for (let i = 0; i <= 3; i++) {
        const y = padT + (i / 3) * (H - padT - padB)
        ctx.beginPath()
        ctx.moveTo(padL, y)
        ctx.lineTo(W - padR, y)
        ctx.stroke()
      }

      // 坐标文字
      ctx.setFillStyle('#D2BC96')
      ctx.setFontSize(10)
      ctx.fillText(String(Math.round(maxY * 10) / 10), 4, padT + 4)
      ctx.fillText(String(Math.round(minY * 10) / 10), 4, H - padB + 2)

      this.series.forEach(function (s, si) {
        const pts = (s.points || []).slice().sort(function (a, b) { return a.t - b.t })
        if (!pts.length) return
        const color = COLORS[si % COLORS.length]
        ctx.setStrokeStyle(color)
        ctx.setLineWidth(2)
        ctx.beginPath()
        pts.forEach(function (p, i) {
          const x = xOf(p.t)
          const y = yOf(p.v)
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        })
        ctx.stroke()
        ctx.setFillStyle(color)
        pts.forEach(function (p) {
          ctx.beginPath()
          ctx.arc(xOf(p.t), yOf(p.v), 2.5, 0, Math.PI * 2)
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
.chart-box { margin: 16rpx 0; background-color: #FFFDF4; border: 3rpx solid #D2BC96; border-radius: 24rpx; padding: 16rpx; }
.chart { display: block; }
.legend { display: flex; flex-wrap: wrap; margin-top: 10rpx; }
.legend-item { display: flex; align-items: center; margin-right: 18rpx; }
.legend-dot { width: 14rpx; height: 14rpx; border-radius: 50%; margin-right: 8rpx; }
.legend-text { font-size: 21rpx; color: #6B4F3F; }
</style>
