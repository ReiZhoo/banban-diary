// 旅行路线布局：定位针按时间蛇形排列，导出图与页面共用同一套坐标算法。
// 输入归一化到「画布宽 width」，输出每个针的位置与相邻针之间的虚线段。

export const ROUTE_DEFAULT = {
  width: 690,
  padding: 24,
  pinWidth: 260,
  pinHeight: 92,
  gapY: 56,
  columns: 2
}

export function layoutRoute(places, options) {
  const opt = Object.assign({}, ROUTE_DEFAULT, options || {})
  const list = (places || []).slice().sort(function (a, b) {
    return new Date((a && a.arrived_at) || 0).getTime() - new Date((b && b.arrived_at) || 0).getTime()
  })
  const cols = Math.max(1, opt.columns)
  const rows = Math.ceil(list.length / cols)
  const pins = []

  for (let i = 0; i < list.length; i++) {
    const row = Math.floor(i / cols)
    const posInRow = i % cols
    const rightToLeft = row % 2 === 1
    const col = rightToLeft ? cols - 1 - posInRow : posInRow
    const x = opt.padding + col * ((opt.width - opt.padding * 2 - opt.pinWidth) / Math.max(1, cols - 1))
    const y = opt.padding + row * (opt.pinHeight + opt.gapY)
    pins.push({ index: i, x: x, y: y, place: list[i] })
  }

  const segments = []
  for (let i = 1; i < pins.length; i++) {
    const a = pins[i - 1]
    const b = pins[i]
    segments.push({
      x1: a.x + opt.pinWidth / 2,
      y1: a.y + opt.pinHeight,
      x2: b.x + opt.pinWidth / 2,
      y2: b.y
    })
  }

  const height = pins.length
    ? opt.padding * 2 + rows * opt.pinHeight + Math.max(0, rows - 1) * opt.gapY
    : opt.pinHeight + opt.padding * 2

  return { pins: pins, segments: segments, height: height, width: opt.width, options: opt }
}

// 页面用 rpx、canvas 用 px：把布局按比例换算
export function scaleLayout(layout, scale) {
  const s = scale || 1
  return {
    width: layout.width * s,
    height: layout.height * s,
    pins: layout.pins.map(function (p) {
      return {
        index: p.index,
        x: p.x * s,
        y: p.y * s,
        w: layout.options.pinWidth * s,
        h: layout.options.pinHeight * s,
        place: p.place
      }
    }),
    segments: layout.segments.map(function (g) {
      return { x1: g.x1 * s, y1: g.y1 * s, x2: g.x2 * s, y2: g.y2 * s }
    })
  }
}
