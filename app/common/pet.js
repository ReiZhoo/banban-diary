// 宠物本的两个小功能：遛狗日历的两态切换、体重的基线区间。
// 全部是纯函数，方便单测与真机之外的自检。

import { composeISO, fmtDate, toDate } from './date.js'
import { newId, toNumber } from './util.js'

export const WALKED = 'walked'
export const MISSED = 'missed'

export function walkRecordsOf(records) {
  return (records || []).filter(function (r) {
    return r && r.data && r.data.subtype === 'walk'
  })
}

// 每一天的遛狗状态：walked / missed（老记录没有 walked 字段，按已遛处理）
export function walkStateByDate(records) {
  const out = {}
  walkRecordsOf(records).forEach(function (r) {
    const key = fmtDate(toDate(r.data.date || r.occurredAt || Date.now()))
    const state = r.data.walked === false ? MISSED : WALKED
    // 同一天有多条时，只要有一条遛了就按遛了
    if (out[key] !== WALKED) out[key] = state
  })
  return out
}

function dateKeyOf(record) {
  return fmtDate(toDate(record.data.date || record.occurredAt || Date.now()))
}

// 点日历格子：没记录 -> 建一条「遛了」；已遛 -> 改「没遛」；没遛 -> 改「遛了」。
// 返回新的 records 数组（不改原对象），页面直接 saveState。
export function toggleWalk(records, notebookId, dateStr, nowISO) {
  const list = (records || []).slice()
  const now = nowISO || new Date().toISOString()
  let target = null
  for (let i = 0; i < list.length; i++) {
    const r = list[i]
    if (!r || r.notebookId !== notebookId || !r.data || r.data.subtype !== 'walk') continue
    if (dateKeyOf(r) !== dateStr) continue
    target = r
    break
  }
  if (!target) {
    const rec = {
      id: newId('rec'),
      notebookId: notebookId,
      createdAt: now,
      updatedAt: now,
      occurredAt: composeISO(dateStr, '12:00'),
      data: { subtype: 'walk', date: composeISO(dateStr, '12:00'), walked: true }
    }
    list.push(rec)
    return { records: list, status: WALKED, created: true }
  }
  const next = target.data.walked === false ? WALKED : MISSED
  const idx = list.indexOf(target)
  list[idx] = Object.assign({}, target, {
    updatedAt: now,
    data: Object.assign({}, target.data, { walked: next === WALKED })
  })
  return { records: list, status: next, created: false }
}

// ---------------- 体重基线 ----------------

export function weightRangeOf(notebook) {
  const meta = (notebook && notebook.meta) || {}
  const min = toNumber(meta.weightMin)
  const max = toNumber(meta.weightMax)
  if (min === null || max === null) return null
  if (min === max) return null
  return min < max ? { min: min, max: max } : { min: max, max: min }
}

// 输入两个数 -> 规整的区间；任一侧为空/非法返回 null（表示不画基线）
export function normalizeWeightRange(minRaw, maxRaw) {
  const a = toNumber(minRaw)
  const b = toNumber(maxRaw)
  if (a === null || b === null) return null
  if (a === b) return null
  return { min: Math.min(a, b), max: Math.max(a, b) }
}

export function weightPointsOf(records) {
  const out = []
  ;(records || []).forEach(function (r) {
    if (!r || !r.data || r.data.subtype !== 'weight') return
    const v = toNumber(r.data.weight)
    if (v === null) return
    const t = toDate(r.data.date || r.occurredAt || 0).getTime()
    if (!isFinite(t)) return
    out.push({ t: t, v: v })
  })
  out.sort(function (a, b) { return a.t - b.t })
  return out
}
