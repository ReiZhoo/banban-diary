// 导出图片的绘图原语：把「要画什么」先算成指令列表（可离线测试），再交给 canvas 执行。
// 这样布局与绘制分离，导出图与页面卡片用同一套颜色和文案规则。

export const PALETTE = {
  paper: '#FDF9F0',
  card: '#FFF7DE',
  cardLight: '#FFFDF7',
  brown: '#9A6B45',
  ink: '#6B4F3F',
  muted: '#D2BC96',
  accent: '#E09A66',
  green: '#A5B494',
  red: '#C0654A',
  soft: '#B79A72'
}

// 估算文字宽度：中日韩全角 1em，数字/小写 0.55em，大写 0.64em，空格 0.3em。
export function charWidth(ch, size) {
  const code = ch.charCodeAt(0)
  if (code >= 0x2e80) return size
  if (ch === ' ') return size * 0.3
  if (ch >= 'A' && ch <= 'Z') return size * 0.64
  if (ch >= 'a' && ch <= 'z') return size * 0.56
  if (ch >= '0' && ch <= '9') return size * 0.56
  return size * 0.5
}

export function measureText(text, size) {
  let w = 0
  const s = String(text || '')
  for (let i = 0; i < s.length; i++) w += charWidth(s[i], size)
  return w
}

export function wrapText(text, size, maxWidth) {
  const raw = String(text === null || text === undefined ? '' : text).replace(/\r\n/g, '\n')
  const out = []
  raw.split('\n').forEach(function (para) {
    if (!para) { out.push(''); return }
    let line = ''
    let width = 0
    for (let i = 0; i < para.length; i++) {
      const ch = para[i]
      const cw = charWidth(ch, size)
      if (width + cw > maxWidth && line) {
        out.push(line)
        line = ch
        width = cw
      } else {
        line += ch
        width += cw
      }
    }
    out.push(line)
  })
  return out
}

export function createPainter(width, padding) {
  const pad = padding === undefined ? 30 : padding
  const p = {
    width: width,
    pad: pad,
    y: 0,
    ops: [],
    contentWidth: function () { return width - pad * 2 },
    push: function (op) { p.ops.push(op); return op },
    space: function (n) { p.y += n },
    text: function (str, o) {
      const opt = o || {}
      const size = opt.size || 28
      const lh = opt.lh || Math.round(size * 1.65)
      const color = opt.color || PALETTE.ink
      const maxW = opt.maxWidth || p.contentWidth()
      const align = opt.align || 'left'
      const x = opt.x === undefined ? pad : opt.x
      const lines = wrapText(str, size, maxW)
      const top = p.y
      lines.forEach(function (line, i) {
        p.push({
          type: 'text',
          x: x,
          y: top + i * lh,
          text: line,
          size: size,
          color: color,
          align: align,
          bold: !!opt.bold
        })
      })
      p.y = top + lines.length * lh
      if (opt.gap) p.y += opt.gap
    },
    rule: function (o) {
      const opt = o || {}
      p.push({
        type: 'line',
        x1: opt.x1 === undefined ? pad : opt.x1,
        y1: p.y,
        x2: opt.x2 === undefined ? width - pad : opt.x2,
        y2: p.y,
        color: opt.color || PALETTE.muted,
        width: opt.width || 2,
        dash: !!opt.dash
      })
      p.y += opt.gap === undefined ? 12 : opt.gap
    },
    rect: function (x, y, w, h, o) {
      const opt = o || {}
      p.push({
        type: 'rect', x: x, y: y, w: w, h: h,
        r: opt.r || 0,
        fill: opt.fill || '',
        stroke: opt.stroke || '',
        lineWidth: opt.lineWidth || 2,
        dash: !!opt.dash
      })
    },
    image: function (src, o) {
      const opt = o || {}
      const w = opt.w || p.contentWidth()
      const x = opt.x === undefined ? pad : opt.x
      let h = opt.h
      if (!h) {
        const size = opt.size || null
        if (size && size.w) h = Math.min(900, Math.round(w * (size.h / size.w)))
        else h = Math.round(w * 0.66)
      }
      p.push({ type: 'image', src: src, x: x, y: p.y, w: w, h: h, r: opt.r || 12 })
      p.y += h + (opt.gap === undefined ? 12 : opt.gap)
    },
    stars: function (value, o) {
      const opt = o || {}
      const v = Math.max(0, Math.min(5, Number(value) || 0))
      const size = opt.size || 30
      const gap = opt.gap === undefined ? 4 : opt.gap
      const x = opt.x === undefined ? pad : opt.x
      for (let i = 0; i < 5; i++) {
        const fill = Math.max(0, Math.min(1, v - i))
        p.push({
          type: 'star', x: x + i * (size + gap), y: p.y,
          size: size, fill: fill, color: opt.color || PALETTE.accent, bg: opt.bg || '#E7D8BF'
        })
      }
      p.y += size + (opt.gapY === undefined ? 10 : opt.gapY)
    }
  }
  return p
}

// 画一颗星：fill 为 0~1，支持半星
function starPath(ctx, cx, cy, outer, inner) {
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const x = cx + Math.cos(a) * r
    const y = cy + Math.sin(a) * r
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
}

// 超长内容等比整体缩小，避免 canvas 尺寸超过设备上限
export function scaleOps(ops, k) {
  return ops.map(function (op) {
    const o = Object.assign({}, op)
    if (o.type === 'text') {
      o.x *= k; o.y *= k
      o.size = Math.max(10, Math.round(o.size * k))
    } else if (o.type === 'line') {
      o.x1 *= k; o.y1 *= k; o.x2 *= k; o.y2 *= k
      o.width = Math.max(1, o.width * k)
    } else if (o.type === 'rect') {
      o.x *= k; o.y *= k; o.w *= k; o.h *= k; o.r *= k
      o.lineWidth = Math.max(1, o.lineWidth * k)
    } else if (o.type === 'image') {
      o.x *= k; o.y *= k; o.w *= k; o.h *= k; o.r *= k
    } else if (o.type === 'star') {
      o.x *= k; o.y *= k; o.size *= k
    }
    return o
  })
}

function setDash(ctx, arr) {
  try { ctx.setLineDash(arr || [], 0) } catch (e) {}
}

function paintText(ctx, op) {
  ctx.setFillStyle(op.color)
  ctx.setFontSize(op.size)
  ctx.setTextAlign(op.align)
  ctx.setTextBaseline('top')
  ctx.fillText(op.text, op.x, op.y)
}

function paintLine(ctx, op) {
  ctx.setStrokeStyle(op.color)
  ctx.setLineWidth(op.width)
  setDash(ctx, op.dash ? [6, 6] : [])
  ctx.beginPath()
  ctx.moveTo(op.x1, op.y1)
  ctx.lineTo(op.x2, op.y2)
  ctx.stroke()
}

function paintRect(ctx, op) {
  setDash(ctx, op.dash ? [8, 6] : [])
  if (op.fill) ctx.setFillStyle(op.fill)
  if (op.stroke) {
    ctx.setStrokeStyle(op.stroke)
    ctx.setLineWidth(op.lineWidth)
  }
  if (op.r > 0) {
    ctx.beginPath()
    ctx.moveTo(op.x + op.r, op.y)
    ctx.lineTo(op.x + op.w - op.r, op.y)
    ctx.arcTo(op.x + op.w, op.y, op.x + op.w, op.y + op.r, op.r)
    ctx.lineTo(op.x + op.w, op.y + op.h - op.r)
    ctx.arcTo(op.x + op.w, op.y + op.h, op.x + op.w - op.r, op.y + op.h, op.r)
    ctx.lineTo(op.x + op.r, op.y + op.h)
    ctx.arcTo(op.x, op.y + op.h, op.x, op.y + op.h - op.r, op.r)
    ctx.lineTo(op.x, op.y + op.r)
    ctx.arcTo(op.x, op.y, op.x + op.r, op.y, op.r)
    ctx.closePath()
    if (op.fill) ctx.fill()
    if (op.stroke) ctx.stroke()
  } else {
    if (op.fill) ctx.fillRect(op.x, op.y, op.w, op.h)
    if (op.stroke) ctx.strokeRect(op.x, op.y, op.w, op.h)
  }
}

function paintImage(ctx, op, resolve) {
  try {
    ctx.drawImage(resolve(op.src), op.x, op.y, op.w, op.h)
  } catch (e) {}
}

function paintStar(ctx, op) {
  const cx = op.x + op.size / 2
  const cy = op.y + op.size / 2
  starPath(ctx, cx, cy, op.size / 2, op.size / 4.6)
  ctx.setFillStyle(op.bg)
  ctx.fill()
  if (op.fill > 0) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(op.x, op.y - 2, op.size * op.fill, op.size + 4)
    ctx.clip()
    starPath(ctx, cx, cy, op.size / 2, op.size / 4.6)
    ctx.setFillStyle(op.color)
    ctx.fill()
    ctx.restore()
  }
}

export function paint(ctx, ops, imageResolver) {
  const resolve = imageResolver || function (s) { return s }
  ops.forEach(function (op) {
    try {
      if (op.type === 'text') paintText(ctx, op)
      else if (op.type === 'line') paintLine(ctx, op)
      else if (op.type === 'rect') paintRect(ctx, op)
      else if (op.type === 'image') paintImage(ctx, op, resolve)
      else if (op.type === 'star') paintStar(ctx, op)
    } catch (e) {
      console.warn('导出时跳过一处绘制', op && op.type, e)
    }
  })
}
