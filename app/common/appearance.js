// 外观设置：主题色、壁纸、本子样式。与日记数据分开存 storage，导出备份不包含。
// 主题色只改导航栏 / 弹窗 / 主色点缀；壁纸是页面底图；本子样式决定书架封面的贴纸插画。

export const COLOR_PRESETS = [
  { id: 'wood', name: '原木棕', nav: '#8A5A3C', primary: '#8F5F3B', accent: '#E09A66', dialog: '#FFF7DE' },
  { id: 'sakura', name: '樱花粉', nav: '#9E6A72', primary: '#9E5A66', accent: '#E39AA1', dialog: '#FFF0EC' },
  { id: 'mint', name: '薄荷绿', nav: '#4F7A61', primary: '#4C7A60', accent: '#7FB08D', dialog: '#F1FAF2' },
  { id: 'sky', name: '雾霾蓝', nav: '#557A92', primary: '#4E738A', accent: '#8FB3C7', dialog: '#F1F7FA' },
  { id: 'grape', name: '葡萄紫', nav: '#6C4960', primary: '#7A4E69', accent: '#E7A2B7', dialog: '#F9F1FA' },
  { id: 'butter', name: '奶油黄', nav: '#8A6A3A', primary: '#96622F', accent: '#D99A5B', dialog: '#FFF9E8' },
  { id: 'coral', name: '豆沙红', nav: '#9C5A4E', primary: '#A85E4F', accent: '#E0A08F', dialog: '#FFF2EE' },
  { id: 'ink', name: '墨灰', nav: '#5A5450', primary: '#5E5651', accent: '#9AA39B', dialog: '#F5F2ED' }
]

export const DEFAULT_COLOR = 'wood'

export const WALLPAPERS = [
  { id: 'none', name: '无', file: '' },
  { id: 'soft', name: '柔化波点', file: 'wallpapers/w1.png' },
  { id: 'blur', name: '重模糊', file: 'wallpapers/w2.png' },
  { id: 'pink', name: '白点粉', file: 'wallpapers/w3.png' },
  { id: 'green', name: '白点绿', file: 'wallpapers/w4.png' },
  { id: 'yellow', name: '白点黄', file: 'wallpapers/w5.png' },
  { id: 'gray', name: '白点灰', file: 'wallpapers/w6.png' }
]

export const DEFAULT_WALLPAPER = 'soft'

// 三套本子封面贴纸：每套按 9 类本子映射一张插画（放在 static/covers/<style>/<type>.svg）
export const COVER_STYLES = [
  {
    id: 'a', name: '手绘原味', desc: '牛皮纸 / 小插图',
    files: {
      diary: 'a/diary.svg', shopping: 'a/shopping.svg', drink: 'a/drink.svg',
      review: 'a/review.svg', pet: 'a/pet.svg', travel: 'a/travel.svg',
      recipe: 'a/recipe.svg', custom: 'a/custom.svg', todo: 'a/todo.svg'
    }
  },
  {
    id: 'b', name: '波点格纹', desc: '波点 / 方格纸',
    files: {
      diary: 'b/diary.svg', shopping: 'b/shopping.svg', drink: 'b/drink.svg',
      review: 'b/review.svg', pet: 'b/pet.svg', travel: 'b/travel.svg',
      recipe: 'b/recipe.svg', custom: 'b/custom.svg', todo: 'b/todo.svg'
    }
  },
  {
    id: 'c', name: '蝴蝶结', desc: '爱心 / 缎带',
    files: {
      diary: 'c/diary.svg', shopping: 'c/shopping.svg', drink: 'c/drink.svg',
      review: 'c/review.svg', pet: 'c/pet.svg', travel: 'c/travel.svg',
      recipe: 'c/recipe.svg', custom: 'c/custom.svg', todo: 'c/todo.svg'
    }
  }
]

export const DEFAULT_COVER_STYLE = 'a'

const K_COLOR = 'app_color'
const K_WALLPAPER = 'app_wallpaper'
const K_COVER = 'app_cover_style'

function readKey(key, fallback) {
  try {
    const v = uni.getStorageSync(key)
    if (typeof v === 'string' && v) return v
  } catch (e) {}
  return fallback
}

function writeKey(key, value) {
  try { uni.setStorageSync(key, value) } catch (e) {}
}

export function colorById(id) {
  for (let i = 0; i < COLOR_PRESETS.length; i++) {
    if (COLOR_PRESETS[i].id === id) return COLOR_PRESETS[i]
  }
  return COLOR_PRESETS[0]
}

export function wallpaperById(id) {
  for (let i = 0; i < WALLPAPERS.length; i++) {
    if (WALLPAPERS[i].id === id) return WALLPAPERS[i]
  }
  return WALLPAPERS[0]
}

export function coverStyleById(id) {
  for (let i = 0; i < COVER_STYLES.length; i++) {
    if (COVER_STYLES[i].id === id) return COVER_STYLES[i]
  }
  return COVER_STYLES[0]
}

export function getColorId() { return readKey(K_COLOR, DEFAULT_COLOR) }
export function getWallpaperId() { return readKey(K_WALLPAPER, DEFAULT_WALLPAPER) }
export function getCoverStyleId() { return readKey(K_COVER, DEFAULT_COVER_STYLE) }

export function setColorId(id) {
  const c = colorById(id)
  writeKey(K_COLOR, c.id)
  return c.id
}
export function setWallpaperId(id) {
  const w = wallpaperById(id)
  writeKey(K_WALLPAPER, w.id)
  return w.id
}
export function setCoverStyleId(id) {
  const s = coverStyleById(id)
  writeKey(K_COVER, s.id)
  return s.id
}

// 本地静态资源 -> App 端可用的 file:// 路径（H5 用 /static/...）
export function staticFileUrl(rel) {
  if (!rel) return ''
  const clean = String(rel).replace(/^\/+/, '').replace(/^static\//, '')
  // App / H5 都用根路径，uni-app 会把 /static 映射到应用资源目录
  return '/static/' + clean
}
export function wallpaperUrlOf(wallpaper) {
  const w = wallpaper || wallpaperById(getWallpaperId())
  return w.file ? staticFileUrl(w.file) : ''
}

// 本子封面插画：按本子类型取对应文件；review 三种小分类共用一张
export function coverArtOf(styleId, type) {
  const style = coverStyleById(styleId || getCoverStyleId())
  const t = style.files[type] ? type : 'custom'
  return staticFileUrl('covers/' + style.files[t])
}
