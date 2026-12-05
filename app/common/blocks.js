// 长文本字段统一用「块」表示，支持在段落之间插入图片：
//   [{ t: 'text', v: '一段文字' }, { t: 'img', v: '_doc/images/x.jpg' }]
// 任何长文本都可能是旧格式的纯字符串，读写前先 normalize。

import { trimText } from './util.js'

export function textBlock(v) {
  return { t: 'text', v: typeof v === 'string' ? v : '' }
}

export function imageBlock(src) {
  return { t: 'img', v: src }
}

export function normalizeBlocks(value) {
  if (Array.isArray(value)) {
    const out = []
    value.forEach(function (b) {
      if (!b || typeof b !== 'object') return
      if (b.t === 'img' && typeof b.v === 'string' && b.v) out.push({ t: 'img', v: b.v })
      else if (b.t === 'text' && typeof b.v === 'string') out.push({ t: 'text', v: b.v })
    })
    return out
  }
  if (typeof value === 'string' && value.length) return [{ t: 'text', v: value }]
  return []
}

export function blocksToText(value) {
  const blocks = normalizeBlocks(value)
  const parts = []
  blocks.forEach(function (b) {
    if (b.t === 'text' && trimText(b.v)) parts.push(b.v)
  })
  return parts.join('\n')
}

export function blocksAreEmpty(value) {
  const blocks = normalizeBlocks(value)
  if (!blocks.length) return true
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]
    if (b.t === 'img') return false
    if (b.t === 'text' && trimText(b.v)) return false
  }
  return true
}

export function countImages(value) {
  return normalizeBlocks(value).filter(function (b) { return b.t === 'img' }).length
}

export function appendText(value, text) {
  const blocks = normalizeBlocks(value)
  const last = blocks[blocks.length - 1]
  if (last && last.t === 'text') last.v = last.v + '\n' + text
  else blocks.push(textBlock(text))
  return blocks
}

export function appendImage(value, src) {
  const blocks = normalizeBlocks(value)
  blocks.push(imageBlock(src))
  return blocks
}

export function setTextAt(value, index, text) {
  const blocks = normalizeBlocks(value).slice()
  if (index >= 0 && index < blocks.length && blocks[index].t === 'text') blocks[index] = textBlock(text)
  return blocks
}

export function removeBlockAt(value, index) {
  const blocks = normalizeBlocks(value).slice()
  if (index >= 0 && index < blocks.length) blocks.splice(index, 1)
  return blocks
}

// 给表单用的「可编辑副本」：末尾补一个空文本块，方便继续写
export function withTrailingText(value) {
  const blocks = normalizeBlocks(value).slice()
  const last = blocks[blocks.length - 1]
  if (!last || last.t !== 'text') blocks.push(textBlock(''))
  return blocks
}
