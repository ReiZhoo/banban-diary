// 数据字典 v3：日记本的类型注册表。
// 页面渲染、表单校验、导出都读这里，避免每个类型各写一套 if/else。

import { blocksAreEmpty } from './blocks.js'
import { composeISO, todayStr, fmtTime } from './date.js'
import { toNumber, trimText, clone } from './util.js'

export const TYPE_ORDER = [
  'diary', 'shopping', 'drink', 'review', 'pet', 'travel', 'recipe', 'custom', 'todo'
]

export const CATEGORY_OPTIONS = ['食品', '日用', '服饰', '数码', '其他']
export const SUGAR_OPTIONS = ['无糖', '三分', '半糖', '七分', '全糖']
export const ICE_OPTIONS = ['去冰', '少冰', '正常冰', '热']
export const FILM_TAGS = ['电影', '剧集', '动漫']
export const BOOK_TAGS = ['小说', '非虚构', '其他']
export const DIFFICULTY_OPTIONS = ['简单', '中等', '困难']
// 宠物健康事项：预置勾选项，另外允许自己加
export const HEALTH_OPTIONS = ['疫苗', '驱虫', '洗澡', '剪指甲', '看病', '喂药', '称重']
export const MOOD_OPTIONS = ['开心', '平静', '难过', '生气', '疲惫', '焦虑']
export const WEATHER_OPTIONS = ['晴', '多云', '阴', '小雨', '大雨', '雪', '风']

// 观后感 / 读后感 / 听后感合并成一个「感想」类型，用 subtype 区分
export const REVIEW_KINDS = ['film', 'book', 'music']

export const DURATION_OPTIONS = (function () {
  const out = []
  for (let m = 10; m <= 180; m += 10) out.push(m + 'min')
  return out
})()

// 列表形态：calendar 日历 / checkin 日历打卡 / todo 待办 / thumbs 缩略图倒序 / rows 一行一条
// 导出形态：single 单条 / route 整条路线 / list 整张清单
export const TYPES = {
  diary: {
    key: 'diary',
    label: '日记',
    list: 'calendar',
    exportMode: 'single',
    card: 'DiaryCard',
    cover: { bg: '#EFF7D3', ink: '#7E9B57', mark: '记' },
    fields: [
      { key: 'date', label: '日期', kind: 'datetime', required: true, dateOnly: true, placeholder: '选择日期' },
      { key: 'time', label: '时间', kind: 'time', placeholder: '选择时间' },
      { key: 'mood', label: '情绪', kind: 'select', options: MOOD_OPTIONS },
      { key: 'weather', label: '天气', kind: 'select', options: WEATHER_OPTIONS },
      { key: 'content', label: '正文', kind: 'longtext', required: true, placeholder: '今天发生了什么…' }
    ]
  },
  shopping: {
    key: 'shopping',
    label: '购物',
    list: 'thumbs',
    exportMode: 'single',
    card: 'ReceiptCard',
    cover: { bg: '#F6E7D2', ink: '#9A6B45', mark: '购' },
    fields: [
      { key: 'shop', label: '店名/渠道', kind: 'text', required: true, placeholder: '线上或线下店名', suggest: 'shopNames' },
      { key: 'purchased_at', label: '购物日期', kind: 'datetime', required: true },
      { key: 'category', label: '分类标签', kind: 'select', options: CATEGORY_OPTIONS },
      { key: 'note', label: '小票备注', kind: 'longtext', placeholder: '备注印在小票底部' },
      {
        key: 'items', label: '商品行', kind: 'items', required: true,
        itemFields: [
          { key: 'name', label: '物品名称', kind: 'text', required: true },
          { key: 'qty', label: '数量', kind: 'number' },
          { key: 'price', label: '价格', kind: 'money' },
          { key: 'rating', label: '评价', kind: 'text' },
          { key: 'repurchase', label: '是否回购', kind: 'bool' },
          { key: 'stockpile', label: '是否囤货', kind: 'bool' },
          { key: 'tags', label: '标签', kind: 'checks', options: [], allowCustom: true, placeholder: '自定义标签' }
        ]
      }
    ]
  },
  drink: {
    key: 'drink',
    label: '奶茶甜品',
    list: 'thumbs',
    exportMode: 'single',
    card: 'DrinkTagCard',
    cover: { bg: '#DFF3E3', ink: '#7FA98B', mark: '茶' },
    fields: [
      { key: 'name', label: '名称', kind: 'text', required: true, placeholder: '喝点什么', suggest: 'drinkNames' },
      { key: 'sugar', label: '甜度', kind: 'select', options: SUGAR_OPTIONS },
      { key: 'sugar_extra', label: '甜度补充', kind: 'text', placeholder: '如：多糖加椰果' },
      { key: 'ice', label: '冰度', kind: 'select', options: ICE_OPTIONS },
      { key: 'ice_extra', label: '冰度补充', kind: 'text', placeholder: '如：去冰少糖' },
      { key: 'shop', label: '店名', kind: 'text', placeholder: '常去的店', suggest: 'drinkShops' },
      { key: 'price', label: '价格', kind: 'money', required: true },
      { key: 'review', label: '评价', kind: 'longtext' }
    ]
  },
  review: {
    key: 'review',
    label: '感想',
    list: 'rows',
    exportMode: 'single',
    card: 'TicketCard',
    cover: { bg: '#F3E9DA', ink: '#8A6F58', mark: '感' },
    subtypes: {
      film: {
        label: '观后感',
        fields: ['name', 'creator', 'watched_at', 'times', 'price', 'rating', 'review', 'tag']
      },
      book: {
        label: '读后感',
        fields: ['name', 'creator', 'read_at', 'times', 'price', 'rating', 'review', 'tag']
      },
      music: {
        label: '听后感',
        fields: ['name', 'artist', 'price', 'rating', 'review', 'cover']
      }
    },
    defaultSubtype: 'film',
    fields: [
      { key: 'name', label: '名称', kind: 'text', required: true, placeholder: '片名 / 书名 / 歌名' },
      { key: 'creator', label: '作者/导演', kind: 'text', placeholder: '导演或作者' },
      { key: 'artist', label: '歌手', kind: 'text', placeholder: '演唱者' },
      { key: 'watched_at', label: '观看日期', kind: 'datetime' },
      { key: 'read_at', label: '阅读日期', kind: 'datetime' },
      { key: 'times', label: '第几次看', kind: 'text', placeholder: '如：第 2 遍' },
      { key: 'price', label: '价格', kind: 'money' },
      { key: 'rating', label: '打分', kind: 'rating', required: true },
      { key: 'review', label: '评价', kind: 'longtext' },
      {
        key: 'tag', label: '类型标签', kind: 'multi', options: FILM_TAGS,
        optionsBySubtype: { film: FILM_TAGS, book: BOOK_TAGS }
      },
      { key: 'cover', label: '封面图', kind: 'image' }
    ]
  },
  pet: {
    key: 'pet',
    label: '宠物',
    list: 'checkin',
    exportMode: 'single',
    card: 'PetCard',
    cover: { bg: '#FCEFD9', ink: '#C09A6B', mark: '宠' },
    subtypes: {
      walk: { label: '遛狗打卡', fields: ['date', 'duration', 'place', 'photo'], required: ['date'] },
      weight: { label: '体重', fields: ['date', 'weight'], required: ['date', 'weight'] },
      status: { label: '状态卡', fields: ['date', 'health'], required: [] }
    },
    defaultSubtype: 'walk',
    fields: [
      { key: 'date', label: '日期', kind: 'datetime', required: true },
      { key: 'duration', label: '时长', kind: 'number', placeholder: '分钟' },
      { key: 'place', label: '地点', kind: 'text' },
      { key: 'photo', label: '照片', kind: 'image' },
      { key: 'weight', label: '体重', kind: 'number', placeholder: 'kg' },
      {
        key: 'health', label: '健康事项', kind: 'checks',
        options: HEALTH_OPTIONS, allowCustom: true, placeholder: '打勾或自己加一项'
      }
    ]
  },
  travel: {
    key: 'travel',
    label: '旅行',
    list: 'rows',
    exportMode: 'route',
    card: 'RouteCard',
    cover: { bg: '#E5EFDA', ink: '#7C9464', mark: '游' },
    fields: [
      { key: 'title', label: '旅行名', kind: 'text', placeholder: '可空，列表用第一个地点名' },
      {
        key: 'places', label: '地点', kind: 'places', required: true,
        placeFields: [
          { key: 'place', label: '地点名', kind: 'text', required: true },
          { key: 'arrived_at', label: '时间', kind: 'datetime', required: true },
          { key: 'photos', label: '照片', kind: 'images' },
          { key: 'cost', label: '花费', kind: 'money' },
          { key: 'duration', label: '停留时长', kind: 'number', placeholder: '分钟' },
          { key: 'recommend', label: '推荐指数', kind: 'rating' },
          { key: 'guide', label: '攻略', kind: 'longtext' },
          { key: 'reviews', label: '分类评价', kind: 'pairs' }
        ]
      }
    ]
  },
  recipe: {
    key: 'recipe',
    label: '食谱',
    list: 'thumbs',
    exportMode: 'single',
    card: 'MenuCard',
    cover: { bg: '#FDF0C4', ink: '#E09A66', mark: '食' },
    fields: [
      { key: 'name', label: '料理名', kind: 'text', required: true },
      { key: 'difficulty', label: '难易程度', kind: 'select', options: DIFFICULTY_OPTIONS },
      { key: 'duration', label: '时长', kind: 'select', options: DURATION_OPTIONS },
      { key: 'taste', label: '美味程度', kind: 'rating' },
      { key: 'ingredients', label: '食材', kind: 'longtext' },
      { key: 'steps', label: '具体方法', kind: 'longtext' },
      { key: 'review', label: '我的评价/感想', kind: 'longtext' }
    ]
  },
  custom: {
    key: 'custom',
    label: '自定义',
    list: 'thumbs',
    exportMode: 'single',
    card: 'GenericCard',
    cover: { bg: '#EFE6D5', ink: '#6B4F3F', mark: '自' },
    fields: [
      { key: 'title', label: '标题', kind: 'text', required: true },
      { key: 'content', label: '正文', kind: 'longtext' }
    ]
  },
  todo: {
    key: 'todo',
    label: '待办',
    list: 'todo',
    exportMode: 'list',
    card: 'NoteListCard',
    cover: { bg: '#F7F1DC', ink: '#C0654A', mark: '事' },
    fields: [
      { key: 'title', label: '任务名', kind: 'text', required: true },
      { key: 'due_at', label: '截止日期', kind: 'datetime' },
      { key: 'done', label: '完成勾选', kind: 'bool', required: true }
    ]
  }
}

// v2 时代的三个本子类型已经合并进 review，读旧数据时要能认出来
export const LEGACY_TYPE_ALIAS = {
  film: 'review',
  book: 'review',
  music: 'review'
}

// 旧类型名 -> 新类型名；认不出的回落到 custom
export function resolveTypeKey(key) {
  if (TYPES[key]) return key
  if (LEGACY_TYPE_ALIAS[key]) return LEGACY_TYPE_ALIAS[key]
  return 'custom'
}

export function getType(key) {
  return TYPES[resolveTypeKey(key)]
}

export function typeLabel(key) {
  return getType(key).label
}

// 本子/记录的小分类（宠物 walk/weight/status、感想 film/book/music）
export function kindOf(notebook, data) {
  const payload = data || {}
  if (payload.subtype) return payload.subtype
  if (notebook && notebook.kind) return notebook.kind
  const t = getType(notebook && notebook.type)
  return t.defaultSubtype || ''
}

export function kindLabel(typeKey, kind) {
  const t = getType(typeKey)
  const sub = t.subtypes && t.subtypes[kind]
  return sub ? sub.label : ''
}

// 全 App 唯一的小分类标签：感想本子显示「观后感 / 读后感 / 听后感」，其它类型用类型名
// （宠物的 walk/weight/status 是本子内部的打卡分类，不能拿来当标题）
export function fullLabel(typeKey, kind) {
  if (resolveTypeKey(typeKey) === 'review') {
    const k = kindLabel(typeKey, kind)
    if (k) return k
  }
  return typeLabel(typeKey)
}

export function getField(typeKey, fieldKey) {
  const t = getType(typeKey)
  const list = t.fields || []
  for (let i = 0; i < list.length; i++) {
    if (list[i].key === fieldKey) return list[i]
  }
  return null
}

// 某类型的可搜索字段：文本 / 长文本 / 名称类
export function searchableFields(typeKey) {
  const t = getType(typeKey)
  return (t.fields || []).filter(function (f) {
    return f.kind === 'text' || f.kind === 'longtext'
  })
}

export function defaultData(typeKey, subtype) {
  const t = getType(typeKey)
  const data = {}
  ;(t.fields || []).forEach(function (f) {
    if (f.kind === 'multi' || f.kind === 'images' || f.kind === 'checks') data[f.key] = []
    else if (f.kind === 'items' || f.kind === 'places' || f.kind === 'pairs') data[f.key] = []
    else if (f.kind === 'longtext') data[f.key] = []
    else if (f.kind === 'rating') data[f.key] = 0
    else if (f.kind === 'bool') data[f.key] = false
    else if (f.kind === 'number' || f.kind === 'money') data[f.key] = null
    else data[f.key] = ''
  })
  if (t.subtypes) data.subtype = subtype || t.defaultSubtype || ''
  if (typeKey === 'diary') {
    data.date = todayStr()
    data.time = fmtTime(new Date())
    data.next_day = false
  }
  if (typeKey === 'todo') data.done = false
  return data
}

export function emptyItem(itemFields) {
  const item = {}
  ;(itemFields || []).forEach(function (f) {
    if (f.kind === 'bool') item[f.key] = false
    else if (f.kind === 'number' || f.kind === 'money') item[f.key] = null
    else if (f.kind === 'multi' || f.kind === 'images' || f.kind === 'checks') item[f.key] = []
    else if (f.kind === 'longtext') item[f.key] = []
    else item[f.key] = ''
  })
  return item
}

export function newItem(typeKey, fieldKey) {
  const f = getField(typeKey, fieldKey)
  if (!f) return {}
  if (f.kind === 'places') return emptyItem(f.placeFields)
  if (f.kind === 'pairs') return { label: '', text: '' }
  return emptyItem(f.itemFields)
}

function isEmptyForValidate(field, value) {
  if (field.kind === 'items' || field.kind === 'places') return !Array.isArray(value) || value.length === 0
  if (field.kind === 'pairs') return !Array.isArray(value) || value.length === 0
  if (field.kind === 'longtext') return blocksAreEmpty(value)
  if (field.kind === 'multi' || field.kind === 'images' || field.kind === 'checks') {
    return !Array.isArray(value) || value.length === 0
  }
  if (field.kind === 'rating') return !(toNumber(value) > 0)
  if (field.kind === 'number' || field.kind === 'money') return toNumber(value) === null
  if (field.kind === 'bool') return false
  return trimText(value) === ''
}

export function validateRecord(typeKey, data, subtype) {
  const t = getType(typeKey)
  const errors = []
  const payload = data || {}
  let fields = t.fields || []
  let requiredKeys = null
  if (t.subtypes) {
    const sub = t.subtypes[subtype || payload.subtype] || t.subtypes[t.defaultSubtype]
    if (sub) {
      fields = fields.filter(function (f) { return sub.fields.indexOf(f.key) >= 0 })
      requiredKeys = sub.required || null
    }
  }
  fields.forEach(function (f) {
    let required = f.required
    if (requiredKeys) required = requiredKeys.indexOf(f.key) >= 0
    if (!required) return
    if (isEmptyForValidate(f, payload[f.key])) errors.push({ field: f.key, message: f.label + '不能为空' })
  })
  // 商品行 / 地点的子字段必填
  if (typeKey === 'shopping' && Array.isArray(payload.items)) {
    payload.items.forEach(function (item, i) {
      if (!trimText(item && item.name)) errors.push({ field: 'items', message: '第 ' + (i + 1) + ' 行商品名称不能为空' })
    })
  }
  if (typeKey === 'travel' && Array.isArray(payload.places)) {
    payload.places.forEach(function (p, i) {
      if (!trimText(p && p.place)) errors.push({ field: 'places', message: '第 ' + (i + 1) + ' 个地点名不能为空' })
      if (!(p && p.arrived_at)) errors.push({ field: 'places', message: '第 ' + (i + 1) + ' 个地点时间不能为空' })
    })
  }
  return errors
}

// 列表 / 导出的「发生时间」：优先用类型自己的时间字段
export function resolveOccurredAt(typeKey, data, fallbackISO) {
  const payload = data || {}
  // 日记只记日期：日期字段是本地 'YYYY-MM-DD'，按当天 00:00 换算
  if (typeKey === 'diary' && typeof payload.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(payload.date)) {
    const t = typeof payload.time === 'string' && /^\d{2}:\d{2}$/.test(payload.time) ? payload.time : '00:00'
    return composeISO(payload.date, t)
  }
  if (typeKey === 'travel' && Array.isArray(payload.places) && payload.places.length) {
    let min = null
    payload.places.forEach(function (p) {
      if (p && p.arrived_at) {
        const ts = new Date(p.arrived_at).getTime()
        if (!isFinite(ts)) return
        if (min === null || ts < min) min = ts
      }
    })
    if (min !== null) return new Date(min).toISOString()
  }
  if (typeKey === 'review') {
    const kind = payload.subtype || 'film'
    const key = kind === 'book' ? 'read_at' : (kind === 'film' ? 'watched_at' : '')
    if (key && payload[key]) return payload[key]
    return fallbackISO || new Date().toISOString()
  }
  const priority = {
    diary: 'date',
    shopping: 'purchased_at',
    pet: 'date',
    todo: 'due_at'
  }
  const key = priority[typeKey]
  if (key && payload[key]) return payload[key]
  return fallbackISO || new Date().toISOString()
}

export function isPetNotebook(notebook) {
  return !!notebook && notebook.type === 'pet'
}

export function cloneData(data) {
  return clone(data || {})
}
