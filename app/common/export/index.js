// 导出入口：把一条记录（或一张待办清单）变成可绘制的指令，并收集需要预加载的图片。

import { buildExport, buildTodoList } from './styles.js'
import { normalizeBlocks } from '../blocks.js'
import { arrayOf } from '../util.js'

function walk(value, out) {
  if (typeof value === 'string') {
    if (/^_doc\//.test(value) || /\.(jpg|jpeg|png|webp)$/i.test(value)) out.push(value)
    return
  }
  if (Array.isArray(value)) {
    value.forEach(function (v) { walk(v, out) })
    return
  }
  if (value && typeof value === 'object') {
    Object.keys(value).forEach(function (k) { walk(value[k], out) })
  }
}

export function collectImages(record) {
  const out = []
  walk((record && record.data) || {}, out)
  const uniq = []
  out.forEach(function (p) {
    if (uniq.indexOf(p) < 0) uniq.push(p)
  })
  return uniq
}

export function buildForRecord(record, notebook, opts) {
  return buildExport(record, notebook, opts || {})
}

export function buildForTodoList(records, notebook) {
  return buildTodoList(arrayOf(records), notebook || {})
}

export function hasBlocksContent(value) {
  return normalizeBlocks(value).length > 0
}
