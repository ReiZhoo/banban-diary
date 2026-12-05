// 卡片渲染共用的小函数：空值判断、金额、日期、选项合并。
import { blocksAreEmpty } from './blocks.js'
import { formatMoney, formatNumber, trimText, toNumber } from './util.js'
import { fmtDateCN, fmtShortDateCN, toDate, fmtTime, weekdayCN } from './date.js'

export function hasText(v) {
  // 数字/布尔字段也要能显示（体重、数量、时长等是 number，不是字符串）
  if (typeof v === 'number') return isFinite(v)
  if (typeof v === 'boolean') return true
  return trimText(v).length > 0
}

export function hasBlocks(v) {
  return !blocksAreEmpty(v)
}

export function moneyText(v) {
  return formatMoney(v)
}

export function numberText(v) {
  return formatNumber(v)
}

export function dayText(iso) {
  if (!iso) return ''
  return fmtDateCN(iso.slice(0, 10))
}

export function shortDayText(iso) {
  if (!iso) return ''
  const d = toDate(iso)
  return fmtShortDateCN(d.getFullYear() + '-' + (d.getMonth() + 1 < 10 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate())
}

export function timeText(iso) {
  if (!iso) return ''
  return fmtTime(toDate(iso))
}

export function fullTimeText(iso) {
  if (!iso) return ''
  const d = toDate(iso)
  return fmtDateCN(d.getFullYear() + '-' + (d.getMonth() + 1 < 10 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate()) + ' ' + fmtTime(d)
}

export function weekdayText(iso) {
  if (!iso) return ''
  const d = toDate(iso)
  const m = d.getMonth() + 1
  return weekdayCN(d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate())
}

// 甜度/冰度这类「单选 + 补充文本」合并成一行
export function mergedOption(selected, extra) {
  const parts = []
  if (hasText(selected)) parts.push(trimText(selected))
  if (hasText(extra)) parts.push(trimText(extra))
  return parts.join(' ')
}

export function ratingOf(v) {
  const n = toNumber(v)
  return n && n > 0 ? n : 0
}

export function boolText(v, yes, no) {
  if (v === true) return yes || '是'
  if (v === false) return no || '否'
  return ''
}

export function countOf(list) {
  return Array.isArray(list) ? list.length : 0
}
