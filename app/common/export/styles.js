// 各类型的导出图渲染：用画布原语拼出与卡片一致的小票 / 标签 / 票 / 书签 / 播放器 / 菜单 / 路线图 / 便签。
// 所有尺寸按 750 宽的设计稿；空字段在这里同样直接跳过，不留空行。

import { createPainter, PALETTE, measureText } from './draw.js'
import { normalizeBlocks } from '../blocks.js'
import {
  hasText, moneyText, numberText, fullTimeText, dayText, weekdayText,
  mergedOption, ratingOf, shortDayText, timeText
} from '../card-helpers.js'
import { layoutRoute } from '../route-layout.js'
import { tagToneOf, tagNoOf } from '../drinks.js'

const W = 750

function startCard(p, offset) {
  p.y = offset || 48
}

function frame(p, opts) {
  const o = opts || {}
  const top = 16
  const h = Math.max(120, p.y - top + 22)
  p.ops.unshift({
    type: 'rect', x: 16, y: top, w: p.width - 32, h: h,
    r: o.r === undefined ? 28 : o.r,
    fill: o.fill || PALETTE.card,
    stroke: o.stroke || '',
    lineWidth: o.lineWidth || 3
  })
  p.y = top + h + 24
}

function imgSize(opts, src) {
  const map = (opts && opts.imageSizes) || {}
  return map[src] || null
}

function drawBlocks(p, blocks, opts, style) {
  const s = style || {}
  normalizeBlocks(blocks).forEach(function (b) {
    if (b.t === 'img') {
      p.image(b.v, { size: imgSize(opts, b.v), w: s.imgWidth || p.contentWidth() })
    } else if (hasText(b.v)) {
      p.text(b.v, {
        size: s.size || 29,
        lh: s.lh || Math.round((s.size || 29) * 1.7),
        color: s.color || PALETTE.ink
      })
    }
  })
}

function chip(p, text, x, y, color) {
  const size = 22
  const w = measureText(text, size) + 22
  p.rect(x, y, w, 32, { r: 16, stroke: color || PALETTE.accent, lineWidth: 2 })
  p.push({ type: 'text', x: x + 11, y: y + 5, text: text, size: size, color: color || PALETTE.accent, align: 'left' })
  return w
}

function labelRow(p, label, value, size) {
  p.push({ type: 'text', x: p.pad, y: p.y, text: label, size: 23, color: PALETTE.green, align: 'left' })
  p.push({ type: 'text', x: p.pad + 96, y: p.y, text: value, size: size || 26, color: PALETTE.ink, align: 'left' })
  p.y += 40
}

// ---------------- 日记 ----------------
function buildDiary(p, record, nb, opts) {
  const d = record.data || {}
  startCard(p, 56)
  p.text(dayText(d.date), { size: 36, color: PALETTE.brown })
  p.text(weekdayText(d.date), { size: 22, color: PALETTE.muted, gap: 10 })
  p.rule({ dash: true })
  drawBlocks(p, d.content, opts, { size: 30 })
  frame(p)
}

// ---------------- 购物小票 ----------------
function buildShopping(p, record, nb, opts) {
  const d = record.data || {}
  startCard(p, 64)
  p.text('小 票', { size: 20, color: PALETTE.muted, align: 'center', x: W / 2, gap: 6 })
  p.text(d.shop || '', { size: 36, color: PALETTE.ink, align: 'center', x: W / 2 })
  if (d.purchased_at || hasText(d.category)) {
    p.text(fullTimeText(d.purchased_at) + (hasText(d.category) ? '  ·  ' + d.category : ''), {
      size: 22, color: PALETTE.soft, align: 'center', x: W / 2, gap: 4
    })
  }
  p.rule({ dash: true, gap: 18 })
  ;(d.items || []).forEach(function (it) {
    const name = it.name || ''
    const price = hasText(moneyText(it.price)) ? moneyText(it.price) : ''
    p.push({ type: 'text', x: p.pad, y: p.y, text: name, size: 29, color: '#4F3A2E', align: 'left' })
    if (price) p.push({ type: 'text', x: W - p.pad, y: p.y, text: price, size: 27, color: PALETTE.brown, align: 'right' })
    p.y += 34
    const subs = []
    if (it.qty !== null && it.qty !== undefined && it.qty !== '') subs.push('×' + numberText(it.qty))
    if (hasText(it.rating)) subs.push(it.rating)
    if (it.repurchase) subs.push('回购')
    if (it.stockpile) subs.push('囤货')
    if (subs.length) {
      p.push({ type: 'text', x: p.pad, y: p.y, text: subs.join('  '), size: 21, color: PALETTE.soft, align: 'left' })
      p.y += 30
    }
    p.rule({ dash: true, color: '#EFE2CA', gap: 8 })
  })
  if (hasText(d.note) && normalizeBlocks(d.note).length) {
    p.space(6)
    p.rule({ dash: true, color: '#EFE2CA', gap: 10 })
    drawBlocks(p, d.note, opts, { size: 26, color: PALETTE.soft })
  }
  p.text('- - - - - - - - - - - -', { size: 20, color: PALETTE.muted, align: 'center', x: W / 2, gap: 4 })
  frame(p, { fill: PALETTE.cardLight, r: 6, stroke: '#E3D2B4' })
}

// ---------------- 奶茶取货贴纸 ----------------
function buildDrink(p, record, nb, opts) {
  const d = record.data || {}
  const tone = tagToneOf((record && record.id) || d.name || '')
  const x0 = 40
  const w = W - 80
  startCard(p, 74)

  // 顶部打孔边
  const holeY = p.y - 34
  const n = 12
  const step = (w - 60) / (n - 1)
  for (let i = 0; i < n; i++) {
    p.rect(x0 + 30 + i * step - 7, holeY, 14, 14, { r: 7, stroke: tone.ink, lineWidth: 2 })
  }
  p.y = holeY + 40

  // 抬头：MILK TEA / #号
  p.push({ type: 'text', x: x0 + 30, y: p.y, text: 'MILK  TEA', size: 20, color: tone.ink, align: 'left' })
  p.push({ type: 'text', x: W - x0 - 30, y: p.y - 8, text: '#' + tagNoOf((record && record.id) || d.name || ''), size: 34, color: tone.ink, align: 'right' })
  p.y += 46

  p.text(d.name || '', { size: 44, color: tone.text })
  p.space(6)

  // 甜度/冰度打勾格
  const checks = []
  const sugar = mergedOption(d.sugar, d.sugar_extra)
  const ice = mergedOption(d.ice, d.ice_extra)
  if (sugar) checks.push(sugar)
  if (ice) checks.push(ice)
  let cx = x0 + 30
  checks.forEach(function (c) {
    p.rect(cx, p.y + 4, 26, 26, { r: 4, stroke: tone.ink, lineWidth: 2 })
    p.push({ type: 'text', x: cx + 4, y: p.y + 2, text: '√', size: 20, color: tone.text, align: 'left' })
    const tw = measureText(c, 22)
    p.push({ type: 'text', x: cx + 34, y: p.y + 6, text: c, size: 22, color: tone.text, align: 'left' })
    cx += 34 + tw + 24
  })
  if (checks.length) p.y += 40

  // 店名 + 价格
  if (hasText(d.shop) || hasText(moneyText(d.price))) {
    if (hasText(d.shop)) p.push({ type: 'text', x: x0 + 30, y: p.y, text: d.shop, size: 24, color: tone.text, align: 'left' })
    if (hasText(moneyText(d.price))) p.push({ type: 'text', x: W - x0 - 30, y: p.y - 2, text: moneyText(d.price), size: 30, color: tone.ink, align: 'right' })
    p.y += 40
  }

  // 条码
  const barY = p.y
  let bx = x0 + 30
  let k = 0
  while (bx < W - x0 - 40) {
    const bw = k % 3 === 0 ? 6 : (k % 3 === 1 ? 3 : 5)
    p.rect(bx, barY, bw, 26, { fill: tone.text })
    bx += bw + (k % 2 ? 7 : 4)
    k++
  }
  p.y = barY + 40

  // 日期 + 底部撕口
  p.push({ type: 'text', x: x0 + 30, y: p.y, text: shortDayText(record.occurredAt), size: 20, color: tone.ink, align: 'left' })
  p.y += 34
  p.rule({ x1: x0 + 30, x2: W - x0 - 30, dash: true, color: tone.ink, gap: 12 })

  if (hasText(d.review) || normalizeBlocks(d.review).length) {
    drawBlocks(p, d.review, opts, { size: 26, color: '#7A5B47' })
  }
  frame(p, { fill: tone.bg, r: 10, stroke: tone.ink })
}

// ---------------- 电影票 ----------------
function buildTicket(p, record, nb, opts) {
  const d = record.data || {}
  startCard(p, 74)
  p.text('观 影 票', { size: 20, color: PALETTE.red, gap: 6 })
  p.text(d.name || '', { size: 38, color: '#4F3A2E', gap: 10 })
  if (ratingOf(d.rating)) p.stars(ratingOf(d.rating), { size: 28, gapY: 14 })
  const rows = []
  if (hasText(d.creator)) rows.push('导演/作者  ' + d.creator)
  if (d.watched_at) rows.push(fullTimeText(d.watched_at))
  if (hasText(d.times)) rows.push(d.times)
  if (d.tag && d.tag.length) rows.push(d.tag.join(' / '))
  rows.forEach(function (r) { p.text(r, { size: 23, color: PALETTE.soft, gap: 2 }) })
  if (normalizeBlocks(d.review).length) {
    p.rule({ dash: true, color: '#E6D6BA', gap: 10 })
    drawBlocks(p, d.review, opts, { size: 26, color: '#7A5B47' })
  }
  if (hasText(moneyText(d.price))) p.text(moneyText(d.price), { size: 28, color: PALETTE.red, align: 'right', x: W - p.pad })
  frame(p, { fill: '#FFF9EC', r: 20, stroke: '#D9C6A6' })
  // 两侧缺口
  const cy = 16 + (p.y - 16) / 2
  p.ops.push({ type: 'rect', x: 4, y: cy - 14, w: 28, h: 28, r: 14, fill: PALETTE.paper })
  p.ops.push({ type: 'rect', x: W - 32, y: cy - 14, w: 28, h: 28, r: 14, fill: PALETTE.paper })
}

// ---------------- 书签 ----------------
function buildBook(p, record, nb, opts) {
  const d = record.data || {}
  startCard(p, 60)
  p.text(d.name || '', { size: 36, color: '#4F3A2E', align: 'center', x: W / 2, gap: 8 })
  if (ratingOf(d.rating)) {
    p.stars(ratingOf(d.rating), { size: 28, x: (W - (28 + 4) * 5) / 2, gapY: 14 })
  }
  const rows = []
  if (hasText(d.creator)) rows.push(d.creator)
  if (d.read_at) rows.push(fullTimeText(d.read_at))
  if (hasText(d.times)) rows.push(d.times)
  if (d.tag && d.tag.length) rows.push(d.tag.join(' / '))
  rows.forEach(function (r) { p.text(r, { size: 22, color: PALETTE.soft, align: 'center', x: W / 2, gap: 2 }) })
  if (normalizeBlocks(d.review).length) {
    p.rule({ dash: true, color: '#DDE4D3', gap: 10 })
    drawBlocks(p, d.review, opts, { size: 26, color: '#6B6F5A' })
  }
  if (hasText(moneyText(d.price))) p.text(moneyText(d.price), { size: 24, color: PALETTE.green, align: 'center', x: W / 2, gap: 4 })
  frame(p, { fill: PALETTE.cardLight, r: 40, stroke: PALETTE.green })
  const cy = 16 + (p.y - 16) / 2
  p.ops.push({ type: 'rect', x: W / 2 - 8, y: 30, w: 16, h: 16, r: 8, fill: PALETTE.paper, stroke: PALETTE.green })
}

// ---------------- 播放器 ----------------
function buildPlayer(p, record, nb, opts) {
  const d = record.data || {}
  startCard(p, 60)
  const coverSize = 210
  if (hasText(d.cover)) {
    p.image(d.cover, { x: p.pad, w: coverSize, h: coverSize, size: imgSize(opts, d.cover), r: 18 })
    p.y -= coverSize + 12
  } else {
    p.rect(p.pad, p.y, coverSize, coverSize, { r: 18, fill: '#F1E4CD', stroke: '#D9C6A6' })
    p.push({ type: 'text', x: p.pad + 70, y: p.y + 65, text: '♪', size: 72, color: PALETTE.muted, align: 'left' })
  }
  const infoX = p.pad + coverSize + 24
  p.push({ type: 'text', x: infoX, y: p.y + 26, text: d.name || '', size: 32, color: '#4F3A2E', align: 'left' })
  if (hasText(d.artist)) p.push({ type: 'text', x: infoX, y: p.y + 72, text: d.artist, size: 22, color: PALETTE.soft, align: 'left' })
  // 进度条：评分决定长度
  const barY = p.y + 130
  const barW = W - p.pad - infoX
  p.rect(infoX, barY, barW, 6, { r: 3, fill: '#EADCC4' })
  const ratio = Math.max(0.06, Math.min(1, ratingOf(d.rating) / 5))
  p.rect(infoX, barY, barW * ratio, 6, { r: 3, fill: PALETTE.accent })
  p.push({ type: 'text', x: infoX, y: barY + 16, text: '0:00', size: 18, color: PALETTE.muted, align: 'left' })
  p.push({ type: 'text', x: W - p.pad, y: barY + 16, text: '★' + (ratingOf(d.rating) || 0).toFixed(1), size: 18, color: PALETTE.muted, align: 'right' })
  p.y += coverSize + 20
  if (ratingOf(d.rating)) p.stars(ratingOf(d.rating), { size: 26, gapY: 12 })
  p.text(shortDayText(record.occurredAt), { size: 20, color: PALETTE.muted, gap: 4 })
  if (normalizeBlocks(d.review).length) {
    p.rule({ dash: true, color: '#E6D6BA', gap: 10 })
    drawBlocks(p, d.review, opts, { size: 26, color: '#7A5B47' })
  }
  frame(p, { fill: '#FFF9EC', r: 28, stroke: '#D9C6A6' })
}

// ---------------- 宠物 ----------------
function healthText(value) {
  if (Array.isArray(value)) {
    const out = []
    value.forEach(function (v) {
      if (typeof v === 'string' && v.trim()) out.push(v.trim())
      else if (v && v.t === 'text' && v.v) out.push(v.v)
    })
    return out.join('  ·  ')
  }
  return ''
}

function buildPet(p, record, nb, opts) {
  const d = record.data || {}
  startCard(p, 60)
  if (d.subtype === 'weight') {
    p.text(numberText(d.weight) + ' kg', { size: 52, color: PALETTE.green })
    p.text(fullTimeText(d.date), { size: 22, color: PALETTE.muted, gap: 8 })
  } else if (d.subtype === 'status') {
    p.text('状态卡', { size: 30, color: PALETTE.ink })
    const health = healthText(d.health)
    if (health) p.text(health, { size: 27, color: PALETTE.green, gap: 8 })
    p.text(shortDayText(record.occurredAt), { size: 22, color: PALETTE.muted, gap: 4 })
  } else {
    p.text(shortDayText(d.date) + '  ' + weekdayText(d.date) + (d.walked === false ? '  ·  没遛' : '  ·  遛了'), { size: 28, color: PALETTE.brown, gap: 10 })
    const meta = []
    if (hasText(d.duration)) meta.push(numberText(d.duration) + ' 分钟')
    if (hasText(d.place)) meta.push(d.place)
    if (meta.length) p.text(meta.join('  ·  '), { size: 24, color: PALETTE.green, gap: 8 })
    if (hasText(d.photo)) p.image(d.photo, { size: imgSize(opts, d.photo) })
  }
  frame(p, { fill: PALETTE.card, r: 28, stroke: PALETTE.muted })
}

// ---------------- 旅行路线图 ----------------
function buildRoute(p, record, nb, opts) {
  const d = record.data || {}
  const places = (d.places || []).slice().sort(function (a, b) {
    return new Date(a.arrived_at || 0).getTime() - new Date(b.arrived_at || 0).getTime()
  })
  const layout = layoutRoute(places, { width: W, padding: 30, pinWidth: 280, pinHeight: 92, gapY: 52, columns: 2 })
  p.y = 40
  p.rect(16, 16, W - 32, layout.height + 40, { r: 28, fill: '#FBFDF7', stroke: '#CBD6BF', lineWidth: 3 })
  if (hasText(d.title)) p.text(d.title, { size: 30, color: '#5F6B4F', x: 40, maxWidth: 500 })
  p.y = 96
  layout.segments.forEach(function (s) {
    p.push({ type: 'line', x1: s.x1, y1: s.y1 + 96 - 30, x2: s.x2, y2: s.y2 + 96 - 30, color: PALETTE.green, width: 3, dash: true })
  })
  layout.pins.forEach(function (pin) {
    const y = pin.y + 96 - 30
    p.rect(pin.x, y, 280, 92, { r: 24, fill: '#F2F7EC', stroke: PALETTE.green, lineWidth: 3 })
    p.rect(pin.x + 16, y + 38, 14, 14, { r: 7, fill: PALETTE.red })
    p.push({ type: 'text', x: pin.x + 40, y: y + 20, text: pin.place.place || '', size: 26, color: '#4F5B41', align: 'left' })
    p.push({ type: 'text', x: pin.x + 40, y: y + 54, text: shortDayText(pin.place.arrived_at) + ' ' + timeText(pin.place.arrived_at), size: 19, color: '#9AA88B', align: 'left' })
  })
  p.y = 16 + layout.height + 40 + 20
}

// ---------------- 食谱菜单 ----------------
function buildMenu(p, record, nb, opts) {
  const d = record.data || {}
  startCard(p, 56)
  p.text(d.name || '', { size: 40, color: '#4F3A2E', gap: 4 })
  p.text(shortDayText(record.occurredAt), { size: 20, color: PALETTE.muted, gap: 6 })
  const meta = []
  if (hasText(d.difficulty)) meta.push(d.difficulty)
  if (hasText(d.duration)) meta.push(d.duration)
  if (meta.length) p.text(meta.join('  ·  '), { size: 23, color: PALETTE.accent, gap: 6 })
  if (ratingOf(d.taste)) p.stars(ratingOf(d.taste), { size: 26, gapY: 10 })
  p.rule({ color: '#E0CBA8', gap: 14 })
  if (normalizeBlocks(d.ingredients).length) {
    p.text('食材', { size: 22, color: PALETTE.red, gap: 4 })
    drawBlocks(p, d.ingredients, opts, { size: 27, color: '#6B5A47' })
    p.space(8)
  }
  if (normalizeBlocks(d.steps).length) {
    p.text('做法', { size: 22, color: PALETTE.red, gap: 4 })
    drawBlocks(p, d.steps, opts, { size: 27, color: '#6B5A47' })
    p.space(8)
  }
  if (normalizeBlocks(d.review).length) {
    p.rule({ dash: true, color: '#EFE2CA', gap: 10 })
    p.text('点评', { size: 22, color: PALETTE.red, gap: 4 })
    drawBlocks(p, d.review, opts, { size: 27, color: '#6B5A47' })
  }
  frame(p, { fill: '#FFFDF4', r: 10, stroke: '#E0CBA8' })
}

// ---------------- 自定义卡片 ----------------
function buildCustom(p, record, nb, opts) {
  const d = record.data || {}
  startCard(p, 56)
  if (hasText(d.title)) p.text(d.title, { size: 36, color: PALETTE.ink, gap: 4 })
  p.text(shortDayText(record.occurredAt), { size: 20, color: PALETTE.muted, gap: 8 })
  drawBlocks(p, d.content, opts, { size: 29 })
  frame(p)
}

// ---------------- 待办单条 ----------------
function buildTodo(p, record, nb, opts) {
  const d = record.data || {}
  startCard(p, 50)
  const rowH = 64
  p.rect(40, p.y, W - 80, rowH, { r: 12, fill: PALETTE.cardLight, stroke: '#EFE2CA', lineWidth: 2 })
  p.rect(60, p.y + 18, 30, 30, { r: 8, fill: d.done ? PALETTE.red : '', stroke: PALETTE.red, lineWidth: 3 })
  if (d.done) p.push({ type: 'text', x: 66, y: p.y + 20, text: '✓', size: 22, color: '#FFF7DE', align: 'left' })
  p.push({ type: 'text', x: 106, y: p.y + 18, text: d.title || '', size: 28, color: d.done ? PALETTE.muted : PALETTE.ink, align: 'left' })
  if (d.due_at) p.push({ type: 'text', x: W - 60, y: p.y + 22, text: shortDayText(d.due_at), size: 21, color: PALETTE.red, align: 'right' })
  p.y += rowH + 20
  frame(p, { fill: PALETTE.cardLight, r: 20, stroke: '#EFE2CA' })
}

// ---------------- 待办整张清单 ----------------
export function buildTodoList(records, notebook, opts) {
  const p = createPainter(W, 40)
  p.y = 60
  p.text(notebook.title || '待办清单', { size: 34, color: PALETTE.ink, gap: 6 })
  p.text('共 ' + records.length + ' 条', { size: 21, color: PALETTE.muted, gap: 16 })
  records.forEach(function (r) {
    const d = r.data || {}
    p.rect(40, p.y, W - 80, 62, { r: 10, fill: PALETTE.cardLight, stroke: '#EFE2CA', lineWidth: 2 })
    p.rect(60, p.y + 17, 28, 28, { r: 8, fill: d.done ? PALETTE.red : '', stroke: PALETTE.red, lineWidth: 3 })
    if (d.done) p.push({ type: 'text', x: 65, y: p.y + 19, text: '✓', size: 20, color: '#FFF7DE', align: 'left' })
    p.push({ type: 'text', x: 104, y: p.y + 17, text: d.title || '', size: 26, color: d.done ? PALETTE.muted : PALETTE.ink, align: 'left' })
    if (d.due_at) p.push({ type: 'text', x: W - 60, y: p.y + 20, text: shortDayText(d.due_at), size: 20, color: PALETTE.red, align: 'right' })
    p.y += 72
  })
  p.y += 10
  return { width: W, height: Math.ceil(p.y), ops: p.ops }
}

const BUILDERS = {
  diary: buildDiary,
  shopping: buildShopping,
  drink: buildDrink,
  pet: buildPet,
  travel: buildRoute,
  recipe: buildMenu,
  custom: buildCustom,
  todo: buildTodo
}

// 感想本子合并后，导出仍按记录的小分类走原来的三种版式
const REVIEW_BUILDERS = {
  film: buildTicket,
  book: buildBook,
  music: buildPlayer
}

export function buildExport(record, notebook, opts) {
  const type = (notebook && notebook.type) || 'custom'
  let fn = BUILDERS[type]
  if (type === 'review') {
    const kind = (record && record.data && record.data.subtype) || (notebook && notebook.kind) || 'film'
    fn = REVIEW_BUILDERS[kind] || buildTicket
  }
  fn = fn || buildCustom
  const p = createPainter(W, 30)
  fn(p, record, notebook, opts || {})
  return {
    width: p.width,
    height: Math.max(120, Math.ceil(p.y)),
    ops: p.ops
  }
}
