// v2 -> v3 迁移：纯函数，输入旧 diary_data.json 的 JSON，输出新状态。
// 规则：旧日记全部进「日记本」；同一天多条按时间顺序合并成一条（文本 + 图片顺序保留）；
// 旧的心情/天气放进 legacy 字段保留，不再参与显示。

import { normalizeBlocks, textBlock, imageBlock } from './blocks.js'
import { composeISO, fmtDate, toDate, nowISO } from './date.js'
import { newId, trimText, arrayOf } from './util.js'
import { TYPES, getType } from './schema.js'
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

function normalizeRecord(raw, notebook, index) {
  const r = raw || {}
  const type = getType(notebook.type).key
  const createdAt = r.createdAt || r.occurredAt || nowISO()
  const occurredAt = r.occurredAt || resolveOccurredAt(type, r.data, createdAt)
  return {
    id: r.id || newId('rec') + '_' + index,
    notebookId: r.notebookId || notebook.id,
    createdAt: createdAt,
    updatedAt: r.updatedAt || createdAt,
    occurredAt: occurredAt,
    data: r.data && typeof r.data === 'object' ? r.data : {},
    legacy: r.legacy && typeof r.legacy === 'object' ? r.legacy : undefined
  }
}

// 读入任意版本的 state 时统一补全结构，页面不必到处判空
export function normalizeState(raw) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const notebooks = arrayOf(src.notebooks).filter(function (nb) {
    return nb && typeof nb === 'object' && TYPES[nb.type]
  }).map(function (nb, i) {
    return {
      id: nb.id || newId('nb') + '_' + i,
      type: nb.type,
      title: nb.title || TYPES[nb.type].label,
      order: typeof nb.order === 'number' ? nb.order : i,
      createdAt: nb.createdAt || nowISO()
    }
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

  return {
    schemaVersion: SCHEMA_VERSION,
    savedAt: src.savedAt || Date.now(),
    notebooks: notebooks,
    records: records
  }
}
