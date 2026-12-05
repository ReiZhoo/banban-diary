// 导入旧版备份：这一次性迁移用。支持两种输入——
// 1) 旧版导出的 { savedAt, entries: [...] } 或直接 entries 数组（v2）
// 2) 新版导出的 { schemaVersion: 3, notebooks, records }（v3，方便以后换机恢复）
// 导入不会覆盖现有数据：v2 会生成一个新本子「旧版导入 YYYY-MM-DD」，v3 会把本子/记录换新 id 后追加。

import { migrateV2Split, normalizeState } from './migrate.js'
import { newId } from './util.js'
import { nowISO, fmtDate } from './date.js'

export function parseBackup(text) {
  const raw = String(text || '').replace(/^\uFEFF/, '').trim()
  if (!raw) throw new Error('内容为空')
  let data
  try {
    data = JSON.parse(raw)
  } catch (e) {
    throw new Error('不是有效的 JSON，请确认复制的是完整的备份文件内容')
  }
  if (Array.isArray(data)) {
    if (!data.length) throw new Error('备份里没有日记')
    return { kind: 'v2', entries: data }
  }
  if (data && Array.isArray(data.entries)) {
    return { kind: 'v2', entries: data.entries }
  }
  if (data && data.schemaVersion === 3 && Array.isArray(data.notebooks)) {
    return { kind: 'v3', notebooks: data.notebooks, records: Array.isArray(data.records) ? data.records : [] }
  }
  if (data && Array.isArray(data.notebooks) && Array.isArray(data.records)) {
    return { kind: 'v3', notebooks: data.notebooks, records: data.records }
  }
  throw new Error('不是可识别的备份：既没有旧的 entries 列表，也不是 v3 结构')
}

export function mergeBackup(state, parsed) {
  const st = normalizeState(state)
  const maxOrder = (st.notebooks || []).reduce(function (m, n) { return Math.max(m, n.order) }, -1)

  if (parsed.kind === 'v2') {
    const migrated = migrateV2Split({ entries: parsed.entries })
    const records = migrated.state.records || []
    if (!records.length) {
      return { state: st, stats: { notebooks: 0, records: 0 } }
    }
    const nb = migrated.state.notebooks[0]
    nb.id = newId('nb')
    nb.title = '旧版导入 ' + fmtDate(new Date())
    nb.order = maxOrder + 1
    records.forEach(function (r) { r.notebookId = nb.id })
    st.notebooks.push(nb)
    st.records = st.records.concat(records)
    return { state: st, stats: { notebooks: 1, records: records.length } }
  }

  const idMap = {}
  parsed.notebooks.forEach(function (nb, i) {
    const nextId = newId('nb')
    idMap[nb.id] = nextId
    const copy = {
      id: nextId,
      type: nb.type || 'custom',
      title: nb.title || '导入的本子',
      order: maxOrder + 1 + i,
      createdAt: nb.createdAt || nowISO()
    }
    if (nb.kind) copy.kind = nb.kind
    if (nb.meta && typeof nb.meta === 'object') copy.meta = Object.assign({}, nb.meta)
    st.notebooks.push(copy)
  })
  let count = 0
  parsed.records.forEach(function (r) {
    const nbId = idMap[r.notebookId]
    if (!nbId) return
    const copy = Object.assign({}, r)
    copy.id = newId('rec')
    copy.notebookId = nbId
    copy.data = r.data && typeof r.data === 'object' ? r.data : {}
    copy.createdAt = r.createdAt || nowISO()
    copy.updatedAt = r.updatedAt || copy.createdAt
    copy.occurredAt = r.occurredAt || copy.createdAt
    st.records.push(copy)
    count++
  })
  return { state: st, stats: { notebooks: parsed.notebooks.length, records: count } }
}
