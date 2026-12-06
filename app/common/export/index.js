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

// 日记整天：把当天的多条记录竖向拼成一张图
export function buildForDay(records, notebook, opts) {
  const list = arrayOf(records)
  const parts = list.map(function (r) { return buildExport(r, notebook, opts || {}) })
  const width = parts.length ? parts[0].width : 750
  const gap = 24
  let y = 0
  const ops = []
  parts.forEach(function (part, i) {
    part.ops.forEach(function (op) {
      const c = Object.assign({}, op)
      c.y = (c.y || 0) + y
      ops.push(c)
    })
    y += part.height + (i < parts.length - 1 ? gap : 0)
  })
  return { width: width, height: y, ops: ops }
}