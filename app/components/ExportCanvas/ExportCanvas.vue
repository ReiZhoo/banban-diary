<template>
  <canvas class="export-canvas" :canvas-id="canvasId" :style="{ width: w + 'px', height: h + 'px' }"></canvas>
</template>

<script>
import { buildForRecord, buildForTodoList, buildForDay, collectImages } from '@/common/export/index.js'
import { paint, scaleOps } from '@/common/export/draw.js'
import { resolvePath } from '@/common/store.js'

const MAX_HEIGHT = 5000

export default {
  name: 'ExportCanvas',
  data() {
    return {
      w: 10,
      h: 10,
      canvasId: 'exportCanvas_' + Math.random().toString(36).slice(2, 8)
    }
  },
  methods: {
    // 单条记录：按类型自动选样式（旅行=整条路线图）
    exportRecord(record, notebook) {
      const self = this
      return this.prepare(collectImages(record)).then(function (sizes) {
        return self.draw(buildForRecord(record, notebook, { imageSizes: sizes }))
      })
    },
    // 日记：当天全部记录拼成一张
    exportDay(records, notebook) {
      const self = this
      const paths = []
      ;(records || []).forEach(function (r) {
        collectImages(r).forEach(function (p) { if (paths.indexOf(p) < 0) paths.push(p) })
      })
      return this.prepare(paths).then(function (sizes) {
        return self.draw(buildForDay(records, notebook, { imageSizes: sizes }))
      })
    },
    // 待办：整张清单
    exportTodoList(records, notebook) {
      const self = this
      const paths = []
      ;(records || []).forEach(function (r) {
        collectImages(r).forEach(function (p) { if (paths.indexOf(p) < 0) paths.push(p) })
      })
      return this.prepare(paths).then(function () {
        return self.draw(buildForTodoList(records, notebook))
      })
    },
    // 预读图片尺寸，保证导出图里图片比例正确
    prepare(paths) {
      const sizes = {}
      if (!paths || !paths.length) return Promise.resolve(sizes)
      const tasks = paths.map(function (p) {
        return new Promise(function (resolve) {
          uni.getImageInfo({
            src: resolvePath(p),
            success(res) { sizes[p] = { w: res.width, h: res.height }; resolve() },
            fail() { resolve() }
          })
        })
      })
      return Promise.all(tasks).then(function () { return sizes })
    },
    draw(built) {
      const self = this
      if (!built || !built.ops || !built.ops.length) return Promise.reject(new Error('没有可导出的内容'))
      let width = built.width
      let height = built.height
      let ops = built.ops
      if (height > MAX_HEIGHT) {
        const k = MAX_HEIGHT / height
        width = Math.round(width * k)
        height = MAX_HEIGHT
        ops = scaleOps(ops, k)
      }
      this.w = width
      this.h = height
      return new Promise(function (resolve, reject) {
        self.$nextTick(function () {
          setTimeout(function () {
            const ctx = uni.createCanvasContext(self.canvasId, self)
            ctx.setFillStyle('#FDF9F0')
            ctx.fillRect(0, 0, width, height)
            paint(ctx, ops, function (src) { return resolvePath(src) })
            ctx.draw(false, function () {
              setTimeout(function () {
                uni.canvasToTempFilePath({
                  canvasId: self.canvasId,
                  x: 0, y: 0, width: width, height: height,
                  destWidth: width, destHeight: height,
                  fileType: 'png',
                  success(res) { resolve(res.tempFilePath) },
                  fail(err) { reject(new Error((err && err.errMsg) || '生成图片失败')) }
                }, self)
              }, 300)
            })
          }, 60)
        })
      })
    }
  }
}
</script>

<style>
/* 必须留在视口内：App 端会把屏幕外的 canvas 裁掉，导致导出空白。
   用透明叠在最底层，不遮挡页面。 */
.export-canvas {
  position: fixed; left: 0; top: 0; z-index: -1; opacity: 0.01; pointer-events: none;
}
</style>
