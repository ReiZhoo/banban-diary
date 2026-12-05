// 通用小工具：id、克隆、防抖、空值判断。不依赖任何第三方库。

let seq = 0

export function newId(prefix) {
  seq = (seq + 1) % 1296
  const t = Date.now().toString(36)
  const r = Math.random().toString(36).slice(2, 6)
  return (prefix || 'x') + '_' + t + '_' + r + seq.toString(36)
}

export function clone(obj) {
  if (obj === null || obj === undefined) return obj
  return JSON.parse(JSON.stringify(obj))
}

export function isPlainObject(v) {
  return Object.prototype.toString.call(v) === '[object Object]'
}

export function debounce(fn, wait) {
  let timer = null
  return function () {
    const args = arguments
    const self = this
    if (timer) clearTimeout(timer)
    timer = setTimeout(function () {
      timer = null
      fn.apply(self, args)
    }, wait || 200)
  }
}

export function trimText(v) {
  return typeof v === 'string' ? v.replace(/^\s+|\s+$/g, '') : ''
}

export function isBlankText(v) {
  return trimText(v).length === 0
}

export function toNumber(v) {
  if (v === null || v === undefined || v === '') return null
  const n = Number(v)
  return isFinite(n) ? n : null
}

// 金额显示：12 -> ¥12，12.5 -> ¥12.50（整数不补零，小数保留两位）
export function formatMoney(v) {
  const n = toNumber(v)
  if (n === null) return ''
  if (Math.abs(n - Math.round(n)) < 0.001) return '¥' + String(Math.round(n))
  return '¥' + n.toFixed(2)
}

export function formatNumber(v) {
  const n = toNumber(v)
  if (n === null) return ''
  if (Math.abs(n - Math.round(n)) < 0.001) return String(Math.round(n))
  return String(n)
}

export function safeJsonParse(text) {
  try {
    return { ok: true, value: JSON.parse(text) }
  } catch (e) {
    return { ok: false, error: e }
  }
}

export function arrayOf(v) {
  return Array.isArray(v) ? v : []
}
