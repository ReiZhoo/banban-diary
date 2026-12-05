// v2 -> v3 迁移：纯函数，输入旧 diary_data.json 的 JSON，输出新状态。
// 规则：旧日记全部进「日记本」；同一天多条按时间顺序合并成一条（文本 + 图片顺序保留）；
// 旧的心情/天气放进 legacy 字段保留，不再参与显示。

import { normalizeBlocks, textBlock, imageBlock } from './blocks.js'
import { composeISO, fmtDate, fmtTime, toDate, nowISO } from './date.js'
import { newId, trimText, arrayOf } from './util.js'
import { TYPES, LEGACY_TYPE_ALIAS, REVIEW_KINDS, getType } from './schema.js'
import { resolveOccurredAt } from './schema.js'

export const SCHEMA_VERSION = 3

function entryDate(e) {
  if (e && typeof e.date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(e.date)) return e.date.slice(0, 10)
  const d = toDate((e && (e.createdAt || e.occurredAt)) || nowISO())
  return fmtDate(d)
}

function entryBlocks(e) {
  const blocks = []
  const text = trimText(e && e.text)
  if (text) blocks.push(textBlock(text))
  arrayOf(e && e.images).forEach(function (src) {
    if (typeof src === 'string' && src) blocks.push(imageBlock(src))
  })
  return blocks
}

export function notebookBlank(typeKey, title, order) {
  const t = getType(typeKey)
  return {
    id: newId('nb'),
    type: t.key,
    title: title || t.label,
    order: order || 0,
    createdAt: nowISO()
  }
}

// 全新安装：给一个空的「日记本」，其余本子让用户自己建
export function createInitialState() {
  return normalizeState({
    schemaVersion: SCHEMA_VERSION,
    savedAt: Date.now(),
    notebooks: [notebookBlank('diary', '日记本', 0)],
    records: []
  })
}

export function migrateV2(v2) {
  const entries = arrayOf(v2 && v2.entries ? v2.entries : v2)
  const valid = entries.filter(function (e) { return e && typeof e === 'object' })

  // 按日期分组，组内按时间升序（无时间按 createdAt）
  const groups = {}
  const order = []
  valid.forEach(function (e) {
    const date = entryDate(e)
    if (!groups[date]) {
      groups[date] = []
      order.push(date)
    }
    groups[date].push(e)
  })

  order.sort()
  const notebook = {
    id: newId('nb'),
    type: 'diary',
    title: '日记本',
    order: 0,
    createdAt: nowISO()
  }
  const records = []
  let firstCreated = null

  order.forEach(function (date) {
    const list = groups[date].slice().sort(function (a, b) {
      const ta = (a.time || '00:00')
      const tb = (b.time || '00:00')
      if (ta !== tb) return ta < tb ? -1 : 1
      return String(a.createdAt || '').localeCompare(String(b.createdAt || ''))
    })
    const blocks = []
    let occurred = null
    let created = null
    const legacy = { mood: '', weather: '', entries: list.length }

    list.forEach(function (e) {
      entryBlocks(e).forEach(function (b) { blocks.push(b) })
      if (!occurred) occurred = composeISO(date, e.time || '00:00')
      const c = e.createdAt || ''
      if (c && (!created || c < created)) created = c
      if (!legacy.mood && e.mood) legacy.mood = e.mood
      if (!legacy.weather && e.weather) legacy.weather = e.weather
      if (c && (!firstCreated || c < firstCreated)) firstCreated = c
    })

    const data = {
      date: date,
      content: normalizeBlocks(blocks)
    }
    records.push({
      id: newId('rec'),
      notebookId: notebook.id,
      createdAt: created || occurred,
      updatedAt: created || occurred,
      occurredAt: occurred,
      data: data,
      legacy: legacy
    })
  })

  if (firstCreated) notebook.createdAt = firstCreated

  const state = normalizeState({
    schemaVersion: SCHEMA_VERSION,
    savedAt: Date.now(),
    notebooks: [notebook],
    records: records
  })

  return {
    state: state,
    stats: {
      entries: valid.length,
      records: records.length,
      notebooks: 1
    }
  }
}

// 导入旧版备份时用：一天多条保留成多条记录，不合并
export function migrateV2Split(v2) {
  const entries = arrayOf(v2 && v2.entries ? v2.entries : v2).filter(function (e) { return e && typeof e === 'object' })
  const notebook = {
    id: newId('nb'),
    type: 'diary',
    title: '旧版导入',
    order: 0,
    createdAt: nowISO()
  }
  const records = []
  entries.forEach(function (e) {
    const date = entryDate(e)
    let time = typeof e.time === 'string' && /^\d{1,2}:\d{2}/.test(e.time) ? e.time.slice(0, 5) : ''
    if (!time) time = fmtTime(toDate(e.createdAt || e.occurredAt || nowISO()))
    const parts = time.split(':')
    time = ('0' + (parseInt(parts[0], 10) || 0)).slice(-2) + ':' + ('0' + (parseInt(parts[1], 10) || 0)).slice(-2)
    const blocks = entryBlocks(e)
    if (!blocks.length) return
    const occurred = composeISO(date, time)
    records.push({
      id: newId('rec'),
      notebookId: notebook.id,
      createdAt: e.createdAt || occurred,
      updatedAt: e.createdAt || occurred,
      occurredAt: occurred,
      data: {
        date: date,
        time: time,
        mood: trimText(e.mood || ''),
        weather: trimText(e.weather || ''),
        content: normalizeBlocks(blocks)
      },
      legacy: { entries: 1 }
    })
  })
  records.sort(function (a, b) { return String(a.occurredAt).localeCompare(String(b.occurredAt)) })
  if (records.length) notebook.createdAt = records[0].createdAt
  const state = normalizeState({
    schemaVersion: SCHEMA_VERSION,
    savedAt: Date.now(),
    notebooks: [notebook],
    records: records
  })
  return { state: state, stats: { entries: entries.length, records: records.length, notebooks: 1 } }
}
// 状态卡的健康事项从「长文本块」改成「勾选项数组」，老数据在这里补一次
function normalizeHealth(value) {
  if (Array.isArray(value)) {
    const out = []
    value.forEach(function (v) {
      if (typeof v === 'string' && trimText(v)) out.push(trimText(v))
      else if (v && typeof v === 'object' && v.t === 'text' && trimText(v.v)) out.push(trimText(v.v))
    })
    return out
  }
  const txt = trimText(value)
  if (!txt) return []
  return txt.split(/\s*[、,，/／]\s*/).filter(function (x) { return !!trimText(x) })
}

function normalizeRecord(raw, notebook, index) {
  const r = raw || {}
  const type = getType(notebook.type).key
  const createdAt = r.createdAt || r.occurredAt || nowISO()
  const data = r.data && typeof r.data === 'object' ? Object.assign({}, r.data) : {}
  // 感想本子合并后：老记录没有 subtype，用本子的 kind 补上
  if (type === 'review' && !data.subtype && REVIEW_KINDS.indexOf(notebook.kind) >= 0) {
    data.subtype = notebook.kind
  }
  if (type === 'pet' && data.subtype === 'status') data.health = normalizeHealth(data.health)
  const occurredAt = r.occurredAt || resolveOccurredAt(type, data, createdAt)
  return {
    id: r.id || newId('rec') + '_' + index,
    notebookId: r.notebookId || notebook.id,
    createdAt: createdAt,
    updatedAt: r.updatedAt || createdAt,
    occurredAt: occurredAt,
    data: data,
    legacy: r.legacy && typeof r.legacy === 'object' ? r.legacy : undefined
  }
}

// 读入任意版本的 state 时统一补全结构，页面不必到处判空
export function normalizeState(raw) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const notebooks = arrayOf(src.notebooks).filter(function (nb) {
    if (!nb || typeof nb !== 'object') return false
    return !!(TYPES[nb.type] || LEGACY_TYPE_ALIAS[nb.type])
  }).map(function (nb, i) {
    const legacyKind = LEGACY_TYPE_ALIAS[nb.type] ? nb.type : ''
    const type = legacyKind ? LEGACY_TYPE_ALIAS[nb.type] : nb.type
    const t = TYPES[type]
    // 只有老数据/用户显式设过的小分类才保留；新本子不强行塞默认小分类
    let kind = nb.kind || legacyKind || ''
    if (!t.subtypes || (kind && !t.subtypes[kind])) kind = ''
    if (!t.subtypes) kind = ''
    const out = {
      id: nb.id || newId('nb') + '_' + i,
      type: type,
      title: nb.title || t.label,
      order: typeof nb.order === 'number' ? nb.order : i,
      createdAt: nb.createdAt || nowISO()
    }
    if (kind) out.kind = kind
    if (nb.meta && typeof nb.meta === 'object') out.meta = Object.assign({}, nb.meta)
    if (nb.coverStyle) out.coverStyle = String(nb.coverStyle)
    return out
  })
  notebooks.sort(function (a, b) { return a.order - b.order })
  notebooks.forEach(function (nb, i) { nb.order = i })

  const nbMap = {}
  notebooks.forEach(function (nb) { nbMap[nb.id] = nb })

  const records = arrayOf(src.records).filter(function (r) {
    return r && typeof r === 'object' && nbMap[r.notebookId]
  }).map(function (r, i) {
    return normalizeRecord(r, nbMap[r.notebookId], i)
  })

  const out = {
    schemaVersion: SCHEMA_VERSION,
    savedAt: src.savedAt || Date.now(),
    notebooks: notebooks,
    records: records
  }
  if (src.settings && typeof src.settings === 'object') out.settings = Object.assign({}, src.settings)
  return out
}
