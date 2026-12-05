// 文本字段的「历史复选」：已选值用顿号拼成字符串，点一下加/减。
// 抽成纯函数：页面里只管显示，拼接规则可单测。

const SEP = '、'

export function splitTokens(value) {
  const raw = typeof value === 'string' ? value : ''
  return raw.split(SEP).map(function (s) { return s.trim() }).filter(function (s) { return !!s })
}

export function hasToken(value, token) {
  return splitTokens(value).indexOf(token) >= 0
}

export function toggleToken(value, token) {
  const list = splitTokens(value)
  const i = list.indexOf(token)
  if (i >= 0) list.splice(i, 1)
  else list.push(token)
  return list.join(SEP)
}

export function addToken(value, token) {
  const text = trim(token)
  if (!text) return typeof value === 'string' ? value : ''
  if (hasToken(value, text)) return value
  const list = splitTokens(value)
  list.push(text)
  return list.join(SEP)
}

function trim(v) {
  return typeof v === 'string' ? v.replace(/^\s+|\s+$/g, '') : ''
}

export { SEP }
