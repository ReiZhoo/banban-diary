// 图表用的纯数学：纵轴范围 + 平滑曲线（单调三次 Hermite，转成贝塞尔控制点）。
// 单独抽出来是为了能在单测里验证「不会过冲到 0 以下」这类问题。

function finite(v) {
  return typeof v === 'number' && isFinite(v)
}

export function axisRange(values, range) {
  const list = (values || []).filter(finite)
  const r = range && finite(range.min) && finite(range.max) ? range : null
  let min = list.length ? Math.min.apply(null, list) : 0
  let max = list.length ? Math.max.apply(null, list) : 1
  if (r) {
    min = Math.min(min, r.min)
    max = Math.max(max, r.max)
  }
  if (min === max) {
    min -= 1
    max += 1
  }
  const pad = Math.max(0.4, (max - min) * 0.18)
  return { min: Math.round((min - pad) * 10) / 10, max: Math.round((max + pad) * 10) / 10 }
}

// 单调三次插值：控制点是 [x,y]，按 x 升序，至少 2 个
export function smoothSegments(points) {
  const pts = (points || []).filter(function (p) {
    return p && finite(p.x) && finite(p.y)
  })
  const n = pts.length
  if (n < 2) return []
  const dx = []
  const dy = []
  const d = []
  for (let i = 0; i < n - 1; i++) {
    const w = pts[i + 1].x - pts[i].x
    dx.push(w)
    dy.push(pts[i + 1].y - pts[i].y)
    d.push(w === 0 ? 0 : (pts[i + 1].y - pts[i].y) / w)
  }
  const m = new Array(n)
  m[0] = d[0]
  m[n - 1] = d[n - 2]
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0
    else m[i] = (d[i - 1] + d[i]) / 2
  }
  // Fritsch–Carlson：限制斜率，避免曲线在两个点之间冲出去
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0
      m[i + 1] = 0
    } else {
      const a = m[i] / d[i]
      const b = m[i + 1] / d[i]
      const s = a * a + b * b
      if (s > 9) {
        const t = 3 / Math.sqrt(s)
        m[i] = t * a * d[i]
        m[i + 1] = t * b * d[i]
      }
    }
  }
  const out = []
  for (let i = 0; i < n - 1; i++) {
    const w = dx[i]
    out.push({
      x1: pts[i].x,
      y1: pts[i].y,
      c1x: pts[i].x + w / 3,
      c1y: pts[i].y + (m[i] * w) / 3,
      c2x: pts[i + 1].x - w / 3,
      c2y: pts[i + 1].y - (m[i + 1] * w) / 3,
      x2: pts[i + 1].x,
      y2: pts[i + 1].y
    })
  }
  return out
}
