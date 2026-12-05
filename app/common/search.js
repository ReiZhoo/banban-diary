// 全 App 一个关键词搜索：搜标题与正文（含购物商品名、旅行地点名），忽略图片。

import { blocksToText } from './blocks.js'
import { getType } from './schema.js'
import { trimText } from './util.js'

function fieldText(value) {
  if (Array.isArray(value)) return blocksToText(value)
  return typeof value === 'string' ? value : ''
}

export function recordSearchText(record, typeKey) {
  const t = getType(typeKey)
  const data = (record && record.data) || {}
  const parts = []
  ;(t.fields || []).forEach(function (f) {
    if (f.kind === 'text' || f.kind === 'longtext') {
      const txt = fieldText(data[f.key])
      if (trimText(txt)) parts.push(txt)
    } else if (f.kind === 'items' && Array.isArray(data[f.key])) {
      data[f.key].forEach(function (item) {
        if (item && trimText(item.name)) parts.push(item.name)
      })
    } else if (f.kind === 'places' && Array.isArray(data[f.key])) {
      data[f.key].forEach(function (p) {
        if (!p) return
        if (trimText(p.place)) parts.push(p.place)
        const guide = fieldText(p.guide)
        if (trimText(guide)) parts.push(guide)
        if (Array.isArray(p.reviews)) {
          p.reviews.forEach(function (r) {
            if (r && trimText(r.text)) parts.push(r.text)
          })
        }
      })
    }
  })
  return parts.join('\n')
}

export function notebookKeyOf(record) {
  return (record && record.notebookId) || ''
}

export function searchState(state, keyword) {
  const q = trimText(keyword).toLowerCase()
  if (!q) return []
  const notebooks = (state && state.notebooks) || []
  const nbMap = {}
  notebooks.forEach(function (nb) { nbMap[nb.id] = nb })
  const out = []
  ;((state && state.records) || []).forEach(function (r) {
    const nb = nbMap[r.notebookId]
    if (!nb) return
    const text = recordSearchText(r, nb.type)
    if (!text || text.toLowerCase().indexOf(q) < 0) return
    out.push({ record: r, notebook: nb, snippet: makeSnippet(text, q) })
  })
  out.sort(function (a, b) {
    return new Date(b.record.occurredAt || 0).getTime() - new Date(a.record.occurredAt || 0).getTime()
  })
  return out
}

export function makeSnippet(text, q, radius) {
  const lower = text.toLowerCase()
  const i = lower.indexOf(q)
  const r = radius || 24
  if (i < 0) return text.slice(0, r * 2)
  const start = Math.max(0, i - r)
  const end = Math.min(text.length, i + q.length + r)
  return (start > 0 ? '…' : '') + text.slice(start, end).replace(/\n/g, ' ') + (end < text.length ? '…' : '')
}
