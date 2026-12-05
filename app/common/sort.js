// 排序规则集中在这里，页面与导出一致。

function ts(iso) {
  const t = new Date(iso || 0).getTime()
  return isFinite(t) ? t : 0
}

// 缩略图倒序：最新在最上；同一时间按创建时间兜底
export function sortByOccurredDesc(records) {
  return (records || []).slice().sort(function (a, b) {
    const d = ts(b.occurredAt) - ts(a.occurredAt)
    if (d !== 0) return d
    return ts(b.createdAt) - ts(a.createdAt)
  })
}

// 待办：未完成在前；组内按截止时间升序；无截止时间排该组最后；同截止时间按创建时间倒序
export function sortTodos(records) {
  return (records || []).slice().sort(function (a, b) {
    const da = a.data || {}
    const db = b.data || {}
    const doneA = da.done ? 1 : 0
    const doneB = db.done ? 1 : 0
    if (doneA !== doneB) return doneA - doneB
    const dueA = da.due_at ? ts(da.due_at) : null
    const dueB = db.due_at ? ts(db.due_at) : null
    if (dueA === null && dueB === null) return ts(b.createdAt) - ts(a.createdAt)
    if (dueA === null) return 1
    if (dueB === null) return -1
    if (dueA !== dueB) return dueA - dueB
    return ts(b.createdAt) - ts(a.createdAt)
  })
}

export function sortRecords(records, listMode) {
  if (listMode === 'todo') return sortTodos(records)
  return sortByOccurredDesc(records)
}

import { fmtDate, toDate } from './date.js'

// 某一天的全部记录：按本地日期比较 occurredAt（避免 ISO 的 UTC 偏移把日期算错）
export function localDateOf(record) {
  return fmtDate(toDate((record && record.occurredAt) || (record && record.createdAt) || Date.now()))
}

export function filterByDate(records, dateStr) {
  return (records || []).filter(function (r) {
    return r && localDateOf(r) === dateStr
  })
}
