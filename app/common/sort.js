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

// 日记一天可以有多条：按 data.time 从早到晚；凌晨 0–5 点算作「当天深夜」，排在最后
export function dayTimeKey(record) {
  const d = (record && record.data) || {}
  let t = typeof d.time === 'string' ? d.time : ''
  if (!/^\d{1,2}:\d{2}$/.test(t)) {
    const dt = toDate((record && record.occurredAt) || 0)
    t = ('0' + dt.getHours()).slice(-2) + ':' + ('0' + dt.getMinutes()).slice(-2)
  }
  const parts = t.split(':')
  const mins = (parseInt(parts[0], 10) || 0) * 60 + (parseInt(parts[1], 10) || 0)
  // 只有明确标记「第二天」的记录才排到当天最后，其余按正常时间
  return d.next_day ? 100000 + mins : mins
}

export function sortDayRecords(records) {
  return (records || []).slice().sort(function (a, b) {
    const d = dayTimeKey(a) - dayTimeKey(b)
    if (d !== 0) return d
    return ts(a.createdAt) - ts(b.createdAt)
  })
}