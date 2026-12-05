// 日期/时间工具：存储统一用字符串，避免时区与序列化差异。
// 记录时间：occurredAt（ISO 字符串），日期字段：'YYYY-MM-DD'，时间字段：'HH:MM'。

export function pad2(n) {
  return n < 10 ? '0' + n : '' + n
}

export function fmtDate(d) {
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate())
}

export function fmtTime(d) {
  return pad2(d.getHours()) + ':' + pad2(d.getMinutes())
}

export function todayStr() {
  return fmtDate(new Date())
}

export function nowTimeStr() {
  return fmtTime(new Date())
}

export function nowISO() {
  return new Date().toISOString()
}

function parseDatePart(str) {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(str || '')
  if (!m) return null
  return { y: +m[1], m: +m[2], d: +m[3] }
}

function parseTimePart(str) {
  const m = /(\d{1,2}):(\d{2})/.exec(str || '')
  if (!m) return { h: 0, mi: 0 }
  return { h: +m[1], mi: +m[2] }
}

// 'YYYY-MM-DD HH:MM' / 'YYYY-MM-DDTHH:MM:SSZ' / Date -> 本地 Date
export function toDate(value) {
  if (value instanceof Date) return value
  if (typeof value === 'number') return new Date(value)
  if (typeof value !== 'string' || !value) return new Date()
  // 带 Z 或时区偏移的 ISO 字符串必须按绝对时间解析，否则会被当成本地时间、日期偏一天
  if (/T.*(Z|[+-]\d{2}:?\d{2})$/i.test(value)) return new Date(value)
  const dpart = parseDatePart(value)
  if (!dpart) return new Date(value)
  const tpart = value.indexOf('T') >= 0 ? parseTimePart(value.slice(value.indexOf('T') + 1)) : parseTimePart(value)
  return new Date(dpart.y, dpart.m - 1, dpart.d, tpart.h, tpart.mi, 0, 0)
}

// 把日期 + 时间拼成 ISO（本地时间 -> ISO UTC）
export function composeISO(dateStr, timeStr) {
  const dt = toDate((dateStr || todayStr()) + ' ' + (timeStr || '00:00'))
  return dt.toISOString()
}

export function occurredAtOf(record) {
  if (!record) return new Date()
  if (record.occurredAt) return toDate(record.occurredAt)
  return toDate(record.createdAt || nowISO())
}

export function fmtDateCN(dateStr) {
  const p = parseDatePart(dateStr)
  if (!p) return dateStr || ''
  return p.y + '年' + p.m + '月' + p.d + '日'
}

export function fmtShortDateCN(dateStr) {
  const p = parseDatePart(dateStr)
  if (!p) return dateStr || ''
  return p.m + '月' + p.d + '日'
}

export function fmtTimeCN(timeStr) {
  return timeStr || ''
}

export function fmtDateTimeCN(iso) {
  const d = toDate(iso)
  return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + fmtTime(d)
}

export function fmtDateTime(iso) {
  const d = toDate(iso)
  return fmtDate(d) + ' ' + fmtTime(d)
}

const WEEK_CN = ['日', '一', '二', '三', '四', '五', '六']

export function weekdayCN(dateStr) {
  const p = parseDatePart(dateStr)
  if (!p) return ''
  return WEEK_CN[new Date(p.y, p.m - 1, p.d).getDay()]
}

// 周一开头的月历矩阵：返回 [{day:0|n, date, isToday}]
export function monthCells(year, month) {
  const first = new Date(year, month, 1)
  const lead = (first.getDay() + 6) % 7
  const total = new Date(year, month + 1, 0).getDate()
  const today = todayStr()
  const cells = []
  for (let i = 0; i < lead; i++) cells.push({ day: 0, date: '', isToday: false })
  for (let d = 1; d <= total; d++) {
    const dateStr = year + '-' + pad2(month + 1) + '-' + pad2(d)
    cells.push({ day: d, date: dateStr, isToday: dateStr === today })
  }
  return cells
}

export function shiftMonth(year, month, delta) {
  let y = year
  let m = month + delta
  while (m < 0) { m += 12; y -= 1 }
  while (m > 11) { m -= 12; y += 1 }
  return { year: y, month: m }
}

export function startOfDay(d) {
  const x = toDate(d)
  return new Date(x.getFullYear(), x.getMonth(), x.getDate(), 0, 0, 0, 0)
}

export function daysBetween(a, b) {
  const diff = startOfDay(b).getTime() - startOfDay(a).getTime()
  return Math.round(diff / 86400000)
}
