// 奶茶本的统计：频率柱状图数据 + 名称/店铺排行 + 历史输入建议。
// 纯函数，页面只负责画；单测在 _test/run.mjs。

import { fmtDate, toDate, daysBetween, startOfDay } from './date.js'
import { trimText, toNumber } from './util.js'

const NO_SHOP = '没写店铺'

function countOfMap(map, key) {
  if (!key) return
  map[key] = (map[key] || 0) + 1
}

function moneyOf(v) {
  const n = toNumber(v)
  return n === null ? 0 : n
}

// 取货贴纸的五种纸张色：卡片与导出图共用，保证同一条记录颜色一致
export const TAG_TONES = [
  { bg: '#FBE3E4', ink: '#B26A72', text: '#6B4A4A' },
  { bg: '#F8ECCB', ink: '#B08A3E', text: '#6B5A36' },
  { bg: '#E3EFD7', ink: '#7B9463', text: '#4F5F43' },
  { bg: '#F4EEDF', ink: '#9C8A6B', text: '#5F5445' },
  { bg: '#DFEAF2', ink: '#6F8CA3', text: '#47565F' }
]

export function hashOf(str) {
  const s = String(str || '')
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000
  return h
}

export function tagToneOf(id) {
  return TAG_TONES[hashOf(id) % TAG_TONES.length]
}

export function tagNoOf(id) {
  return String(hashOf(id) % 890 + 100)
}

// 记录里能看出「点了什么」的才算一条奶茶记录
export function isDrinkRecord(record) {
  if (!record || !record.data) return false
  const d = record.data
  return !!trimText(d.name)
}

export function drinkRecordsOf(records) {
  return (records || []).filter(isDrinkRecord)
}

function sortRank(map, spendMap, limit) {
  const list = Object.keys(map).map(function (k) {
    return { name: k, count: map[k], spend: Math.round((spendMap[k] || 0) * 100) / 100 }
  })
  list.sort(function (a, b) {
    if (b.count !== a.count) return b.count - a.count
    return b.spend - a.spend
  })
  return list.slice(0, limit || 8)
}

// 近 days 天每天喝了几杯（含 0 的空白日，柱状图才连续）
export function dailySeries(records, days, now) {
  const n = Math.max(1, days || 30)
  const today = startOfDay(now || new Date())
  const buckets = {}
  const out = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000)
    const key = fmtDate(d)
    buckets[key] = 0
    out.push({ date: key, label: (d.getMonth() + 1) + '/' + d.getDate(), count: 0 })
  }
  drinkRecordsOf(records).forEach(function (r) {
    const key = fmtDate(toDate(r.occurredAt || r.data.date || Date.now()))
    if (buckets[key] === undefined) return
    buckets[key] += 1
  })
  out.forEach(function (day) { day.count = buckets[day.date] })
  return out
}

export function drinkStats(records, now) {
  const list = drinkRecordsOf(records)
  const nameMap = {}
  const nameSpend = {}
  const shopMap = {}
  const shopSpend = {}
  let spend = 0
  let maxPrice = 0
  const days = {}
  list.forEach(function (r) {
    const d = r.data || {}
    const name = trimText(d.name)
    countOfMap(nameMap, name)
    nameSpend[name] = (nameSpend[name] || 0) + moneyOf(d.price)
    const shop = trimText(d.shop) || NO_SHOP
    countOfMap(shopMap, shop)
    shopSpend[shop] = (shopSpend[shop] || 0) + moneyOf(d.price)
    const price = moneyOf(d.price)
    spend += price
    if (price > maxPrice) maxPrice = price
    days[fmtDate(toDate(r.occurredAt || Date.now()))] = true
  })
  const sorted = list.slice().sort(function (a, b) {
    return toDate(a.occurredAt || 0).getTime() - toDate(b.occurredAt || 0).getTime()
  })
  const first = sorted.length ? toDate(sorted[0].occurredAt || 0) : null
  const last = sorted.length ? toDate(sorted[sorted.length - 1].occurredAt || 0) : null
  const spanDays = first && last ? daysBetween(first, last) + 1 : 0
  return {
    total: list.length,
    spend: Math.round(spend * 100) / 100,
    avgPrice: list.length ? Math.round((spend / list.length) * 100) / 100 : 0,
    maxPrice: maxPrice,
    days: Object.keys(days).length,
    spanDays: spanDays,
    firstAt: first ? first.toISOString() : '',
    lastAt: last ? last.toISOString() : '',
    byDay: dailySeries(list, 30, now),
    byName: sortRank(nameMap, nameSpend, 8),
    byShop: sortRank(shopMap, shopSpend, 8)
  }
}

// 名称 / 店铺的历史值：按出现次数排序，供编辑页复选
export function drinkSuggestions(records) {
  const nameMap = {}
  const shopMap = {}
  drinkRecordsOf(records).forEach(function (r) {
    const d = r.data || {}
    const name = trimText(d.name)
    if (name) nameMap[name] = (nameMap[name] || 0) + 1
    const shop = trimText(d.shop)
    if (shop) shopMap[shop] = (shopMap[shop] || 0) + 1
  })
  function toList(map) {
    return Object.keys(map).map(function (k) { return { value: k, count: map[k] } }).sort(function (a, b) {
      if (b.count !== a.count) return b.count - a.count
      return a.value.localeCompare(b.value)
    }).map(function (x) { return x.value })
  }
  return { names: toList(nameMap), shops: toList(shopMap) }
}
