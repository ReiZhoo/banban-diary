// 各类型的导出图渲染：用画布原语拼出与卡片一致的小票 / 标签 / 票 / 书签 / 播放器 / 菜单 / 路线图 / 便签。
// 所有尺寸按 750 宽的设计稿；空字段在这里同样直接跳过，不留空行。

import { createPainter, PALETTE, measureText } from './draw.js'
import { normalizeBlocks } from '../blocks.js'
import {
  hasText, moneyText, numberText, fullTimeText, dayText, weekdayText,
  mergedOption, ratingOf, shortDayText, timeText
} from '../card-helpers.js'
import { layoutRoute } from '../route-layout.js'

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

// ---------------- 奶茶标签 ----------------
function buildDrink(p, record, nb, opts) {
  const d = record.data || {}
  startCard(p, 70)
  const x0 = 52
  const w = W - 104
  p.rect(x0, p.y - 26, w, 20, { r: 10, fill: PALETTE.paper, stroke: PALETTE.accent, lineWidth: 3 })
  p.text(d.name || '', { size: 38, color: PALETTE.brown, align: 'center', x: W / 2, gap: 6 })
  const sugar = mergedOption(d.sugar, d.sugar_extra)
  const ice = mergedOption(d.ice, d.ice_extra)
  let chipX = W / 2
  const chips = []
  if (sugar) chips.push('甜 ' + sugar)
  if (ice) chips.push('冰 ' + ice)
  let totalW = 0
  chips.forEach(function (c) { totalW += measureText(c, 22) + 34 })
  chipX = (W - totalW) / 2
  chips.forEach(function (c) {
    const cw = chip(p, c, chipX, p.y + 6, PALETTE.red)
    chipX += cw + 12
  })
  p.y += 52
  if (hasText(d.shop) || hasText(moneyText(d.price))) {
    if (hasText(d.shop)) p.push({ type: 'text', x: p.pad, y: p.y, text: d.shop, size: 25, color: PALETTE.soft, align: 'left' })
    if (hasText(moneyText(d.price))) p.push({ type: 'text', x: W - p.pad, y: p.y, text: moneyText(d.price), size: 28, color: PALETTE.accent, align: 'right' })
    p.y += 38
  }
  p.text(shortDayText(record.occurredAt), { size: 20, color: PALETTE.muted, align: 'center', x: W / 2, gap: 4 })
  if (hasText(d.review) || normalizeBlocks(d.review).length) {
    p.rule({ dash: true, color: '#F0D8C0', gap: 10 })
    drawBlocks(p, d.review, opts, { size: 26, color: '#7A5B47' })
  }
  frame(p, { fill: '#FFF3E2', r: 40, stroke: PALETTE.accent })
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
function buildPet(p, record, nb, opts) {
  const d = record.data || {}
  startCard(p, 60)
  if (d.subtype === 'weight') {
    p.text(numberText(d.weight) + ' kg', { size: 52, color: PALETTE.green })
    p.text(fullTimeText(d.date), { size: 22, color: PALETTE.muted, gap: 8 })
  } else if (d.subtype === 'status') {
    p.text('状态卡', { size: 30, color: PALETTE.ink })
    if (hasText(d.weight)) p.text(numberText(d.weight) + ' kg', { size: 28, color: PALETTE.green, gap: 6 })
    drawBlocks(p, d.health, opts, { size: 27 })
  } else {
    p.text(shortDayText(d.date) + '  ' + weekdayText(d.date), { size: 28, color: PALETTE.brown, gap: 10 })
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
  film: buildTicket,
  book: buildBook,
  music: buildPlayer,
  pet: buildPet,
  travel: buildRoute,
  recipe: buildMenu,
  custom: buildCustom,
  todo: buildTodo
}

export function buildExport(record, notebook, opts) {
  const type = (notebook && notebook.type) || 'custom'
  const fn = BUILDERS[type] || buildCustom
  const p = createPainter(W, 30)
  fn(p, record, notebook, opts || {})
  return {
    width: p.width,
    height: Math.max(120, Math.ceil(p.y)),
    ops: p.ops
  }
}
