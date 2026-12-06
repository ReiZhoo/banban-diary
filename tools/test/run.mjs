import fs from 'node:fs'

const results = []
function check(name, cond, detail) {
  results.push({ name, ok: !!cond, detail: cond ? '' : String(detail || '') })
}

const schema = await import('../../app/common/schema.js')
const migrateMod = await import('../../app/common/migrate.js')
const sortMod = await import('../../app/common/sort.js')
const routeMod = await import('../../app/common/route-layout.js')
const searchMod = await import('../../app/common/search.js')
const blocks = await import('../../app/common/blocks.js')
const dateMod = await import('../../app/common/date.js')
const masonryMod = await import('../../app/common/masonry.js')
const stylesMod = await import('../../app/common/export/styles.js')
const drawMod = await import('../../app/common/export/draw.js')
const importMod = await import('../../app/common/import.js')
const helpers = await import('../../app/common/card-helpers.js')
const composeISO = dateMod.composeISO

// ---------- 迁移 ----------
const v2 = {
  savedAt: 1,
  entries: [
    { date: '2026-11-01', time: '09:30', text: 'A1', images: ['_doc/images/a.jpg'], mood: 'happy', weather: 'sunny', createdAt: '2026-11-01T01:30:00.000Z' },
    { date: '2026-11-01', time: '21:00', text: 'A2', images: [], mood: '', weather: 'rainy', createdAt: '2026-11-01T13:00:00.000Z' },
    { date: '2026-11-02', time: '10:00', text: 'B1', images: [], createdAt: '2026-11-02T02:00:00.000Z' }
  ]
}
const m = migrateMod.migrateV2(v2)
check('migrate: 2 records', m.state.records.length === 2, m.state.records.length)
check('migrate: 1 notebook diary', m.state.notebooks.length === 1 && m.state.notebooks[0].type === 'diary', JSON.stringify(m.state.notebooks))
check('migrate: stats.entries=3', m.stats.entries === 3, JSON.stringify(m.stats))
const r0 = m.state.records[0]
check('migrate: first date local', r0.data.date === '2026-11-01', r0.data.date)
check('migrate: blocks order', r0.data.content.length === 3 && r0.data.content[0].t === 'text' && r0.data.content[1].t === 'img' && r0.data.content[2].t === 'text', JSON.stringify(r0.data.content))
check('migrate: legacy mood', r0.legacy && r0.legacy.mood === 'happy', JSON.stringify(r0.legacy))
check('migrate: legacy entries=2', r0.legacy.entries === 2, JSON.stringify(r0.legacy))
check('migrate: occurredAt is ISO', /^\d{4}-\d{2}-\d{2}T/.test(r0.occurredAt), r0.occurredAt)
check('migrate: 空数组也建本子', migrateMod.migrateV2({ entries: [] }).state.notebooks.length === 1)
check('migrate: 坏输入不崩', migrateMod.migrateV2(null).state.records.length === 0)

// normalizeState 幂等
const normalized = migrateMod.normalizeState(m.state)
check('normalize: 幂等', normalized.records.length === 2 && normalized.notebooks.length === 1)

// ---------- 排序 ----------
const todoRecs = [
  { id: 'a', occurredAt: '2026-01-01T00:00:00.000Z', createdAt: '2026-01-01T00:00:00.000Z', data: { done: false, due_at: '2026-03-01T00:00:00.000Z' } },
  { id: 'b', occurredAt: '2026-01-02T00:00:00.000Z', createdAt: '2026-01-02T00:00:00.000Z', data: { done: false, due_at: null } },
  { id: 'c', occurredAt: '2026-01-03T00:00:00.000Z', createdAt: '2026-01-03T00:00:00.000Z', data: { done: true, due_at: '2026-02-01T00:00:00.000Z' } },
  { id: 'd', occurredAt: '2026-01-04T00:00:00.000Z', createdAt: '2026-01-04T00:00:00.000Z', data: { done: false, due_at: '2026-02-01T00:00:00.000Z' } }
]
const ts = sortMod.sortTodos(todoRecs).map((r) => r.id).join('')
check('sortTodos: 未完成按截止升序、无截止最后、已完成在后', ts === 'dabc' || ts === 'badc' ? ts === 'dabc' : false, ts)

const occ = [{ occurredAt: '2026-01-01T00:00:00.000Z' }, { occurredAt: '2026-02-01T00:00:00.000Z' }]
check('sortByOccurredDesc', sortMod.sortByOccurredDesc(occ)[0].occurredAt === '2026-02-01T00:00:00.000Z')

// ---------- 路线布局 ----------
const places = [
  { place: 'P1', arrived_at: '2026-01-01T01:00:00.000Z' },
  { place: 'P2', arrived_at: '2026-01-01T02:00:00.000Z' },
  { place: 'P3', arrived_at: '2026-01-01T03:00:00.000Z' },
  { place: 'P4', arrived_at: '2026-01-01T04:00:00.000Z' },
  { place: 'P5', arrived_at: '2026-01-01T05:00:00.000Z' }
]
const lay = routeMod.layoutRoute(places, { width: 690, padding: 24, pinWidth: 260, pinHeight: 92, gapY: 56, columns: 2 })
check('route: 5 pins', lay.pins.length === 5)
check('route: pin0 左上', lay.pins[0].x === 24 && lay.pins[0].y === 24, JSON.stringify(lay.pins[0]))
check('route: pin1 右上', lay.pins[1].x === 690 - 24 - 260, lay.pins[1].x)
check('route: pin2 第二行右侧', lay.pins[2].x === lay.pins[1].x && lay.pins[2].y === 24 + 92 + 56, JSON.stringify(lay.pins[2]))
check('route: segments=4', lay.segments.length === 4)
check('route: height 3 行', lay.height === 24 * 2 + 3 * 92 + 2 * 56, lay.height)

// ---------- 搜索 ----------
const st = m.state
check('search: 命中 A2', searchMod.searchState(st, 'A2').length === 1)
check('search: 忽略大小写/空', searchMod.searchState(st, '  ').length === 0)

// ---------- 校验 ----------
check('validate: diary 空报 2 条', schema.validateRecord('diary', {}).length === 2, JSON.stringify(schema.validateRecord('diary', {})))
check('validate: shopping 缺 items 报错', schema.validateRecord('shopping', { shop: 'x', purchased_at: '2026-01-01T00:00:00.000Z', items: [] }).length >= 1)
check('validate: todo 合法', schema.validateRecord('todo', { title: 'x', done: false }).length === 0)
check('validate: pet weight 需要体重', schema.validateRecord('pet', { subtype: 'weight', date: '2026-01-01T00:00:00.000Z', weight: null }, 'weight').length === 1)

// ---------- blocks ----------
check('blocks: 文本拼接', blocks.blocksToText([{ t: 'text', v: 'x' }, { t: 'img', v: 'a' }, { t: 'text', v: 'y' }]) === 'x\ny')
check('blocks: 图片算非空', blocks.blocksAreEmpty([{ t: 'img', v: 'a' }]) === false)
check('blocks: 字符串兼容', blocks.normalizeBlocks('hello').length === 1)
check('helpers: 数字字段算有值', helpers.hasText(5.2) === true && helpers.hasText(0) === true)
check('helpers: 空字符串/空数组算空', helpers.hasText('') === false && helpers.hasBlocks([]) === false)

// ---------- 日期 ----------
check('date: composeISO 本地 0 点', dateMod.composeISO('2026-11-01', '00:00') === new Date(2026, 10, 1, 0, 0, 0, 0).toISOString())
check('date: diary occurredAt 用当地 0 点', schema.resolveOccurredAt('diary', { date: '2026-11-01' }) === new Date(2026, 10, 1).toISOString())
check('date: toDate 解析 ISO', dateMod.toDate('2026-11-01T10:00:00.000Z') instanceof Date)
check('date: 带 Z 的 ISO 按绝对时间解析', dateMod.toDate('2026-12-04T16:00:00.000Z').getTime() === Date.parse('2026-12-04T16:00:00.000Z'))
check('date: 本地日期字符串仍按本地解析', dateMod.toDate('2026-12-05 08:30').getHours() === 8)
check('sort: 日记日期不被 UTC 偏移带偏', (function () {
  const iso = dateMod.composeISO('2026-12-05', '00:00')
  return sortMod.localDateOf({ occurredAt: iso }) === '2026-12-05'
})())

// ---------- 导出渲染 ----------
const ISO1 = '2026-11-01T09:30:00.000Z'
const ISO2 = '2026-11-02T10:00:00.000Z'
function rec(typeKey, data) {
  return { id: 'rec_1', notebookId: 'nb_1', occurredAt: ISO1, createdAt: ISO1, data }
}
const exportCases = {
  diary: rec('diary', { date: '2026-11-01', content: [{ t: 'text', v: '今天很好' }] }),
  shopping: rec('shopping', { shop: '小卖部', purchased_at: ISO1, category: '食品', note: [], items: [{ name: '苹果', qty: 2, price: 12, rating: '甜', repurchase: true, stockpile: false }] }),
  drink: rec('drink', { name: '半糖奶茶', sugar: '半糖', sugar_extra: '加珍珠', ice: '去冰', price: 15 }),
  film: rec('review', { subtype: 'film', name: '某电影', rating: 4.5, tag: ['电影'], review: [{ t: 'text', v: '好看' }], creator: '导演' }),
  book: rec('review', { subtype: 'book', name: '某书', rating: 4, tag: ['小说'], creator: '作者' }),
  music: rec('review', { subtype: 'music', name: '某歌', artist: '歌手', rating: 5 }),
  'pet-walk': rec('pet', { subtype: 'walk', date: ISO1, duration: 30, place: '公园', walked: true }),
  'pet-weight': rec('pet', { subtype: 'weight', date: ISO1, weight: 5.2 }),
  'pet-status': rec('pet', { subtype: 'status', health: ['疫苗', '洗澡'] }),
  travel: rec('travel', { title: '春游', places: [{ place: 'A', arrived_at: ISO1 }, { place: 'B', arrived_at: ISO2 }] }),
  recipe: rec('recipe', { name: '番茄炒蛋', difficulty: '简单', duration: '20min', ingredients: [{ t: 'text', v: '番茄' }] }),
  custom: rec('custom', { title: '标题', content: [{ t: 'text', v: '正文' }] }),
  todo: rec('todo', { title: '买牛奶', done: false, due_at: ISO2 })
}
const REVIEW_KEYS = ['film', 'book', 'music']
Object.keys(exportCases).forEach(function (key) {
  const typeKey = key.indexOf('pet-') === 0 ? 'pet' : (REVIEW_KEYS.indexOf(key) >= 0 ? 'review' : key)
  const built = stylesMod.buildExport(exportCases[key], { type: typeKey, title: '测试本' })
  check('export ' + key + ': 有指令且高度合理', built.ops.length > 0 && built.height > 100, JSON.stringify({ h: built.height, n: built.ops.length }))
  const bad = built.ops.filter(function (op) {
    if (op.type === 'text') return op.text === undefined || op.text === null || String(op.text).indexOf('undefined') >= 0 || String(op.text).indexOf('NaN') >= 0
    if (op.type === 'rect' || op.type === 'image') return !isFinite(op.x) || !isFinite(op.y) || !isFinite(op.w) || !isFinite(op.h)
    if (op.type === 'line') return !isFinite(op.x1) || !isFinite(op.y1) || !isFinite(op.x2) || !isFinite(op.y2)
    return false
  })
  check('export ' + key + ': 没有 undefined/NaN', bad.length === 0, JSON.stringify(bad.slice(0, 2)))
})

const emptyBuilt = stylesMod.buildExport(rec('shopping', { items: [] }), { type: 'shopping', title: '空' })
check('export: 空记录不崩', emptyBuilt.ops.length > 0 && emptyBuilt.height > 100)

const todoListBuilt = stylesMod.buildTodoList([
  { id: '1', occurredAt: ISO1, createdAt: ISO1, data: { title: '未完成A', done: false, due_at: ISO2 } },
  { id: '2', occurredAt: ISO1, createdAt: ISO1, data: { title: '已完成B', done: true } }
], { title: '待办本' })
check('export 待办清单: 生成', todoListBuilt.ops.length > 0 && todoListBuilt.height > 100)

const scaled = drawMod.scaleOps([{ type: 'rect', x: 100, y: 200, w: 300, h: 400, r: 20, lineWidth: 4 }], 0.5)
check('scaleOps: 坐标减半', scaled[0].x === 50 && scaled[0].w === 150 && scaled[0].lineWidth === 2, JSON.stringify(scaled[0]))
check('wrapText: 断行正确', drawMod.wrapText('中文中文中文', 10, 30).length === 2, JSON.stringify(drawMod.wrapText('中文中文中文', 10, 30)))
check('measureText: 中文比数字宽', drawMod.measureText('中', 10) > drawMod.measureText('1', 10))

// ---------- 导入旧备份 ----------
const v2BackupText = JSON.stringify(v2)
const p1 = importMod.parseBackup(v2BackupText)
check('import: 识别 v2 备份', p1.kind === 'v2' && p1.entries.length === 3, JSON.stringify(p1).slice(0, 80))
check('import: 识别 entries 数组', importMod.parseBackup(JSON.stringify(v2.entries)).kind === 'v2')
const v3Backup = { schemaVersion: 3, notebooks: [{ id: 'nb_old', type: 'custom', title: '旧本', order: 0, createdAt: ISO1 }], records: [{ id: 'r_old', notebookId: 'nb_old', createdAt: ISO1, updatedAt: ISO1, occurredAt: ISO1, data: { title: 'x', content: [] } }] }
const p3 = importMod.parseBackup(JSON.stringify(v3Backup))
check('import: 识别 v3 备份', p3.kind === 'v3' && p3.notebooks.length === 1)
let parseFailed = false
try { importMod.parseBackup('{"foo":1}') } catch (e) { parseFailed = true }
check('import: 非法内容报错', parseFailed)

const baseState = migrateMod.createInitialState()
const merged2 = importMod.mergeBackup(baseState, p1)
check('import: v2 按条导入到新本子', merged2.stats.records === 3 && merged2.stats.notebooks === 1, JSON.stringify(merged2.stats))
check('import: v2 同一天保留多条与时间', merged2.state.records.filter(function (r) { return r.data.date === '2026-11-01' }).length === 2 && merged2.state.records.some(function (r) { return r.data.date === '2026-11-01' && r.data.time === '21:00' }))
check('import: 原本子保留', merged2.state.notebooks.length === 2, merged2.state.notebooks.length)
const importedNb = merged2.state.notebooks.filter(function (n) { return n.title.indexOf('旧版导入') === 0 })[0]
check('import: 导入本子标题', !!importedNb, JSON.stringify(merged2.state.notebooks.map(function (n) { return n.title })))
check('import: 导入记录挂到新本子', merged2.state.records.every(function (r) { return r.notebookId === importedNb.id }))

const merged3 = importMod.mergeBackup(migrateMod.createInitialState(), p3)
check('import: v3 换新 id', merged3.stats.records === 1 && merged3.state.records[0].id !== 'r_old', merged3.state.records[0].id)
check('import: v3 本子名保留', merged3.state.notebooks.some(function (n) { return n.title === '旧本' }))

// ---------- 观/读/听后感合并 ----------
const petMod = await import('../../app/common/pet.js')
const chartMod = await import('../../app/common/chart.js')
const drinksMod = await import('../../app/common/drinks.js')

check('schema: review 是唯一感想类型', schema.TYPE_ORDER.indexOf('review') >= 0 && !schema.TYPES.film && !schema.TYPES.book && !schema.TYPES.music)
check('schema: 旧类型名映射到 review', schema.resolveTypeKey('film') === 'review' && schema.resolveTypeKey('book') === 'review' && schema.resolveTypeKey('music') === 'review')
check('schema: review 三个小分类', schema.REVIEW_KINDS.length === 3 && schema.TYPES.review.subtypes.book.label === '读后感')
check('schema: 感想发布默认小分类', schema.defaultData('review').subtype === 'film')
check('schema: 感想必填按小分类校验', schema.validateRecord('review', { subtype: 'music', name: '', rating: 0 }, 'music').length === 2)
check('schema: 感想音乐不需要日期', schema.validateRecord('review', { subtype: 'music', name: '歌', rating: 3 }, 'music').length === 0)
check('schema: 观后感时间取观看日期', schema.resolveOccurredAt('review', { subtype: 'film', watched_at: ISO2 }) === ISO2)
check('schema: 读后感时间取阅读日期', schema.resolveOccurredAt('review', { subtype: 'book', read_at: ISO2 }) === ISO2)
check('schema: 听后感时间回落到 occurredAt', schema.resolveOccurredAt('review', { subtype: 'music' }, ISO1) === ISO1)

// 老数据：film 本子 + 记录 -> review + kind
const legacyState = migrateMod.normalizeState({
  schemaVersion: 3,
  notebooks: [
    { id: 'nb_f', type: 'film', title: '电影本', order: 0, createdAt: ISO1 },
    { id: 'nb_b', type: 'book', title: '读书本', order: 1, createdAt: ISO1 },
    { id: 'nb_m', type: 'music', title: '歌单本', order: 2, createdAt: ISO1 }
  ],
  records: [
    { id: 'r1', notebookId: 'nb_f', occurredAt: ISO1, createdAt: ISO1, data: { name: '片', rating: 4, watched_at: ISO1 } },
    { id: 'r2', notebookId: 'nb_b', occurredAt: ISO1, createdAt: ISO1, data: { name: '书', rating: 4 } },
    { id: 'r3', notebookId: 'nb_m', occurredAt: ISO1, createdAt: ISO1, data: { name: '歌', rating: 4 } }
  ]
})
check('migrate: 旧 film 本子变 review + kind', legacyState.notebooks[0].type === 'review' && legacyState.notebooks[0].kind === 'film', JSON.stringify(legacyState.notebooks[0]))
check('migrate: 旧 book/music 本子保留各自 kind', legacyState.notebooks[1].kind === 'book' && legacyState.notebooks[2].kind === 'music')
check('migrate: 旧记录补上 subtype', legacyState.records[0].data.subtype === 'film' && legacyState.records[2].data.subtype === 'music', JSON.stringify(legacyState.records.map(function (r) { return r.data.subtype })))
check('migrate: 幂等（再归一化不变）', (function () {
  const again = migrateMod.normalizeState(legacyState)
  return again.notebooks.length === 3 && again.records[0].data.subtype === 'film' && again.notebooks[0].type === 'review'
})())

// 宠物状态卡：老的长文本 health -> 勾选数组
const petState = migrateMod.normalizeState({
  schemaVersion: 3,
  notebooks: [{ id: 'nb_p', type: 'pet', title: '宠物', order: 0, createdAt: ISO1, meta: { weightMin: 4, weightMax: 6 } }],
  records: [{ id: 'r1', notebookId: 'nb_p', occurredAt: ISO1, createdAt: ISO1, data: { subtype: 'status', health: [{ t: 'text', v: '疫苗' }, { t: 'text', v: '洗澡' }] } }]
})
check('migrate: 状态卡 health 转数组', JSON.stringify(petState.records[0].data.health) === JSON.stringify(['疫苗', '洗澡']), JSON.stringify(petState.records[0].data.health))
check('migrate: 本子 meta 保留', petState.notebooks[0].meta && petState.notebooks[0].meta.weightMin === 4, JSON.stringify(petState.notebooks[0]))

// ---------- 遛狗切换 ----------
const walkRecs = [{ id: 'w1', notebookId: 'nb_p', occurredAt: composeISO('2026-12-01', '12:00'), data: { subtype: 'walk', date: composeISO('2026-12-01', '12:00'), walked: true } }]
const walkStates = petMod.walkStateByDate(walkRecs)
check('walk: 已有的遛狗日 -> walked', walkStates['2026-12-01'] === 'walked', JSON.stringify(walkStates))
const toMissed = petMod.toggleWalk(walkRecs, 'nb_p', '2026-12-01')
check('walk: 再点一下变没遛', toMissed.status === 'missed' && toMissed.records[0].data.walked === false, JSON.stringify(toMissed.status))
check('walk: 不改原数组', walkRecs[0].data.walked === true)
const backToWalked = petMod.toggleWalk(toMissed.records, 'nb_p', '2026-12-01')
check('walk: 第三下变回遛了', backToWalked.status === 'walked' && backToWalked.records[0].data.walked === true)
const created = petMod.toggleWalk([], 'nb_p', '2026-12-02')
check('walk: 空白日点一下新建遛狗记录', created.created === true && created.records.length === 1 && created.records[0].data.subtype === 'walk', JSON.stringify(created.records))
check('walk: 新建记录落在当天 12 点', created.records[0].data.date === composeISO('2026-12-02', '12:00'))
check('walk: 别的本子不受影响', petMod.toggleWalk(walkRecs, 'nb_other', '2026-12-01').records.length === 2)

// ---------- 体重基线 ----------
check('weight: 基线读取', JSON.stringify(petMod.weightRangeOf({ meta: { weightMin: 4, weightMax: 6 } })) === JSON.stringify({ min: 4, max: 6 }))
check('weight: 没设置返回 null', petMod.weightRangeOf({}) === null && petMod.weightRangeOf({ meta: { weightMin: 4 } }) === null)
check('weight: 上下限写反自动交换', (function () {
  const r = petMod.normalizeWeightRange(6, 4)
  return r.min === 4 && r.max === 6
})())
check('weight: 上下限相同不成立', petMod.normalizeWeightRange(5, 5) === null)
check('weight: 空值不成立', petMod.normalizeWeightRange('', 5) === null && petMod.normalizeWeightRange('abc', 5) === null)
check('weight: 只算体重记录的点', petMod.weightPointsOf([
  { data: { subtype: 'weight', weight: 5, date: ISO1 } },
  { data: { subtype: 'status', health: [] } },
  { data: { subtype: 'weight', weight: null, date: ISO2 } }
]).length === 1)

// ---------- 平滑曲线 ----------
check('chart: 两点一段贝塞尔', chartMod.smoothSegments([{ x: 0, y: 0 }, { x: 10, y: 10 }]).length === 1)
check('chart: 单调数据不过冲', (function () {
  const segs = chartMod.smoothSegments([{ x: 0, y: 10 }, { x: 10, y: 10 }, { x: 20, y: 30 }])
  return segs.every(function (s) {
    return [s.c1y, s.c2y].every(function (v) { return isFinite(v) && v >= 10 - 0.001 && v <= 30 + 0.001 })
  })
})())
check('chart: 单点不画线', chartMod.smoothSegments([{ x: 0, y: 0 }]).length === 0)
check('chart: 纵轴包含基线', (function () {
  const r = chartMod.axisRange([5.2], { min: 4, max: 6 })
  return r.min <= 4 && r.max >= 6
})())
check('chart: 空数据也有范围', (function () {
  const r = chartMod.axisRange([], null)
  return isFinite(r.min) && isFinite(r.max) && r.max > r.min
})())

// ---------- 奶茶统计 ----------
const drinkRecs = [
  { id: 'd1', occurredAt: composeISO('2026-12-01', '15:00'), data: { name: '杨枝甘露', shop: '茶百道', price: 18 } },
  { id: 'd2', occurredAt: composeISO('2026-12-01', '18:00'), data: { name: '杨枝甘露', shop: '茶百道', price: 16 } },
  { id: 'd3', occurredAt: composeISO('2026-12-03', '13:00'), data: { name: '芋泥波波', shop: '古茗', price: 14 } },
  { id: 'd4', occurredAt: composeISO('2026-12-03', '20:00'), data: { name: '美式', shop: '', price: 10 } }
]
const dStats = drinksMod.drinkStats(drinkRecs, new Date(2026, 11, 5))
check('drink: 总杯数', dStats.total === 4, dStats.total)
check('drink: 总花费', dStats.spend === 58, dStats.spend)
check('drink: 名称排行第一', dStats.byName[0].name === '杨枝甘露' && dStats.byName[0].count === 2, JSON.stringify(dStats.byName))
check('drink: 店铺排行含「没写店铺」', dStats.byShop.some(function (s) { return s.name === '没写店铺' }), JSON.stringify(dStats.byShop))
check('drink: 频率序列 30 天', dStats.byDay.length === 30)
check('drink: 频率序列末尾是今天', dStats.byDay[29].date === '2026-12-05', dStats.byDay[29].date)
const series7 = drinksMod.dailySeries(drinkRecs, 7, new Date(2026, 11, 5))
check('drink: 近 7 天窗口', series7.length === 7 && series7[6].count === 0, JSON.stringify(series7[6]))
const sug = drinksMod.drinkSuggestions(drinkRecs)
check('drink: 名称建议按次数排', sug.names[0] === '杨枝甘露', JSON.stringify(sug.names))
check('drink: 店铺建议按次数排', sug.shops[0] === '茶百道', JSON.stringify(sug.shops))

// ---------- 历史复选（奶茶名/店名的多选） ----------
const suggestMod = await import('../../app/common/suggest.js')
check('suggest: 空值切成空数组', suggestMod.splitTokens('').length === 0 && suggestMod.splitTokens(null).length === 0)
check('suggest: 顿号拆分', JSON.stringify(suggestMod.splitTokens('一点点、茶百道')) === JSON.stringify(['一点点', '茶百道']))
check('suggest: 点一下加进来', suggestMod.toggleToken('', '一点点') === '一点点')
check('suggest: 再点一下取消', suggestMod.toggleToken('一点点', '一点点') === '')
check('suggest: 多选按顿号拼接', suggestMod.toggleToken('一点点', '茶百道') === '一点点、茶百道', suggestMod.toggleToken('一点点', '茶百道'))
check('suggest: 手输的内容保留', suggestMod.toggleToken('自写店名', '一点点') === '自写店名、一点点')
check('suggest: hasToken 判断', suggestMod.hasToken('a、b', 'b') === true && suggestMod.hasToken('a、b', 'c') === false)

// ---------- 封面 ----------
const coversMod = await import('../../app/common/covers.js')
check('cover: 默认封面字来自类型', coversMod.coverOfNotebook({ type: 'diary' }).mark === '记')
check('cover: 感想本子按 kind 取封面', coversMod.coverOfNotebook({ type: 'review', kind: 'book' }).mark === '书')
check('cover: 旧 coverText 字段不再影响封面', coversMod.coverOfNotebook({ type: 'diary', coverText: 'AB' }).mark === '记')

// ---------- 主题 ----------
const themesMod = await import('../../app/common/themes.js')
function hexLum(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''))
  if (!m) return 0
  const n = parseInt(m[1], 16)
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (v) {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]
}
function contrast(a, b) {
  const la = hexLum(a)
  const lb = hexLum(b)
  const hi = Math.max(la, lb)
  const lo = Math.min(la, lb)
  return (hi + 0.05) / (lo + 0.05)
}
const THEME_KEYS = ['bg', 'bgSoft', 'card', 'cardSoft', 'ink', 'inkStrong', 'inkSoft', 'muted', 'line', 'lineSoft', 'primary', 'primaryInk', 'accent', 'green', 'danger', 'tape', 'paperLine', 'mask']
check('theme: 内置主题 id 唯一且含默认原木', themesMod.THEMES.some(function (t) { return t.id === 'wood' }) && (function () {
  const ids = themesMod.THEMES.map(function (t) { return t.id })
  return ids.every(function (id, i) { return ids.indexOf(id) === i })
})())
check('theme: 未知/已删主题回落到原木', themesMod.themeById('nope').id === 'wood' && themesMod.themeById('sakura').id === 'wood' && themesMod.DEFAULT_THEME === 'wood')
check('theme: 每套 token 齐全', themesMod.THEMES.every(function (t) { return THEME_KEYS.every(function (k) { return !!t.colors[k] }) }), JSON.stringify(themesMod.THEMES.map(function (t) { return t.id })))
check('theme: 正文/卡片对比度 >= 4.5', themesMod.THEMES.every(function (t) { return contrast(t.colors.ink, t.colors.card) >= 4.5 }), themesMod.THEMES.map(function (t) { return t.id + ':' + contrast(t.colors.ink, t.colors.card).toFixed(2) }).join(','))
check('theme: 主色上文字对比度 >= 4.5', themesMod.THEMES.every(function (t) { return contrast(t.colors.primaryInk, t.colors.primary) >= 4.5 }), themesMod.THEMES.map(function (t) { return t.id + ':' + contrast(t.colors.primaryInk, t.colors.primary).toFixed(2) }).join(','))
check('theme: 主色对底色可辨（>=3）', themesMod.THEMES.every(function (t) { return contrast(t.colors.primary, t.colors.bg) >= 3 }), themesMod.THEMES.map(function (t) { return t.id + ':' + contrast(t.colors.primary, t.colors.bg).toFixed(2) }).join(','))
check('theme: themeStyleOf 映射 CSS 变量', (function () {
  const s = themesMod.themeStyleOf(themesMod.themeById('wood'))
  return s['--bg'] === '#FDF9F0' && s['--primary'] === '#8F5F3B'
})())

check('theme: 每套都有合法设计风格', themesMod.THEMES.every(function (t) {
  return t.style && themesMod.STYLE_IDS.indexOf(t.style.id) >= 0 &&
    ['keep', 'spiral', 'tabs', 'strap', 'clip', 'none'].indexOf(t.style.coverDeco) >= 0 &&
    ['hand', 'soft', 'square'].indexOf(t.style.coverShape) >= 0 &&
    ['dots', 'ruled', 'grid', 'plain'].indexOf(t.style.coverTexture) >= 0
}), JSON.stringify(themesMod.THEMES.map(function (t) { return t.id + ':' + (t.style && t.style.id) })))
check('theme: styleClassOf 输出样式类', themesMod.styleClassOf(themesMod.themeById('wood')) === 'style-classic' && themesMod.styleClassOf(null) === 'style-classic')

// ---------- 外观（主题色 / 壁纸 / 本子样式） ----------
const appearance = await import('../../app/common/appearance.js')
check('appearance: 6 套壁纸同源配色且 id 唯一', appearance.COLOR_PRESETS.length === 6 && (function () {
  const ids = appearance.COLOR_PRESETS.map(function (c) { return c.id })
  return ids.every(function (id, i) { return ids.indexOf(id) === i })
})())
check('appearance: 每套主题色字段齐全', appearance.COLOR_PRESETS.every(function (c) {
  return c.name && /^#[0-9a-f]{6}$/i.test(c.nav) && /^#[0-9a-f]{6}$/i.test(c.primary) && /^#[0-9a-f]{6}$/i.test(c.accent) && /^#[0-9a-f]{6}$/i.test(c.dialog)
}))
check('appearance: 壁纸 7 项（含「无」）', appearance.WALLPAPERS.length === 7 && appearance.WALLPAPERS[0].id === 'none')
check('appearance: 壁纸文件存在', appearance.WALLPAPERS.filter(function (w) { return w.file }).every(function (w) {
  return fs.existsSync(new URL('../../app/static/' + w.file, import.meta.url))
}))
check('appearance: 3 套本子样式，各 12 类（含感想细分）', appearance.COVER_STYLES.length === 3 && appearance.COVER_STYLES.every(function (s) {
  return Object.keys(s.files).length === 12
}))
check('appearance: 本子插画文件存在', appearance.COVER_STYLES.every(function (s) {
  return Object.keys(s.files).every(function (k) {
    return fs.existsSync(new URL('../../app/static/covers/' + s.files[k], import.meta.url))
  })
}))
check('appearance: 贴纸文件存在', ['search', 'more', 'add', 'cat', 'note', 'bunny', 'panda'].every(function (n) {
  return fs.existsSync(new URL('../../app/static/stickers/' + n + '.svg', import.meta.url))
}))
check('appearance: staticFileUrl 输出 /static 路径', appearance.staticFileUrl('covers/a/diary.svg') === '/static/covers/a/diary.svg')
check('appearance: coverArtOf 按类型映射', appearance.coverArtOf('b', 'shopping') === '/static/covers/b/shopping.svg' && appearance.coverArtOf('b', 'review_film') === '/static/covers/b/review_film.svg' && appearance.coverArtOf('x', 'nope') === '/static/covers/a/custom.svg')
// ---------- 日记时间排序 / 0-5 点深夜 ----------
check('sort: 一天多条按时间排序', (function () {
  const list = [
    { id: 'a', data: { time: '00:30' }, occurredAt: '2026-12-05T16:30:00.000Z' },
    { id: 'b', data: { time: '14:00' }, occurredAt: '2026-12-05T06:00:00.000Z' },
    { id: 'c', data: { time: '23:00' }, occurredAt: '2026-12-05T15:00:00.000Z' }
  ]
  return sortMod.sortDayRecords(list).map(function (r) { return r.id }).join(',') === 'a,b,c'
})())
check('sort: 标记第二天的记录排最后', (function () {
  const list = [
    { id: 'tag', data: { time: '09:00', next_day: true }, occurredAt: '2026-12-05T01:00:00.000Z' },
    { id: 'late', data: { time: '23:00' }, occurredAt: '2026-12-05T15:00:00.000Z' }
  ]
  return sortMod.sortDayRecords(list).map(function (r) { return r.id }).join(',') === 'late,tag'
})())
check('schema: 日记 occurredAt 使用 time', (function () {
  const d = new Date(schema.resolveOccurredAt('diary', { date: '2026-12-05', time: '14:30' }))
  return d.getHours() === 14 && d.getMinutes() === 30
})())
// ---------- 两列瀑布流 ----------
check('masonry: 一短一长一短，第二张短卡补在第一列', (function () {
  const list = [
    { id: 'a', h: 100 },
    { id: 'b', h: 400 },
    { id: 'c', h: 120 }
  ]
  const cols = masonryMod.assignColumns(list, function (r) { return r.h })
  return cols[0].map(function (r) { return r.id }).join(',') === 'a,c' &&
    cols[1].map(function (r) { return r.id }).join(',') === 'b'
})())
check('masonry: 空列表返回两列空数组', (function () {
  const cols = masonryMod.assignColumns([], function () { return 1 })
  return cols.length === 2 && cols[0].length === 0 && cols[1].length === 0
})())
// ---------- 汇总 ----------
const failed = results.filter((r) => !r.ok)
const summary = { total: results.length, failed: failed.length, results }
fs.writeFileSync(new URL('./result.json', import.meta.url), JSON.stringify(summary, null, 2))
process.exit(failed.length ? 1 : 0)

// ---------- 日记时间排序 / 0-5 点深夜 ----------
check('sort: 一天多条按时间排序，0-5 点排最后', (function () {
  const list = [
    { id: 'a', data: { time: '00:30' }, occurredAt: '2026-12-05T16:30:00.000Z' },
    { id: 'b', data: { time: '14:00' }, occurredAt: '2026-12-05T06:00:00.000Z' },
    { id: 'c', data: { time: '23:00' }, occurredAt: '2026-12-05T15:00:00.000Z' }
  ]
  const sorted = sortMod.sortDayRecords(list).map(function (r) { return r.id }).join(',')
  return sorted === 'b,c,a'
})(), 'expect b,c,a')

// 日记 occurredAt 带时间
check('schema: 日记 occurredAt 使用 time', (function () {
  const iso = schema.resolveOccurredAt('diary', { date: '2026-12-05', time: '14:30' })
  const d = new Date(iso)
  return d.getHours() === 14 && d.getMinutes() === 30
})())