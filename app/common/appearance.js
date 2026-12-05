// 外观设置：主题色、壁纸、本子样式。与日记数据分开存 storage，导出备份不包含。
// 主题色只改导航栏 / 弹窗 / 主色点缀；壁纸是页面底图；本子样式决定书架封面的贴纸插画。

export const COLOR_PRESETS = [
  { id: 'wood', name: '原木棕', nav: '#E6C9A8', ink: '#6B4F3F', primary: '#B98A5E', accent: '#E8B48C', dialog: '#FFF7E4' },
  { id: 'sakura', name: '樱花粉', nav: '#F6C9D2', ink: '#7A4A52', primary: '#C9838E', accent: '#F0A9B4', dialog: '#FFF1F2' },
  { id: 'mint', name: '薄荷绿', nav: '#C4DFCB', ink: '#3F5A4A', primary: '#76A886', accent: '#9CC7A8', dialog: '#F2FBF3' },
  { id: 'sky', name: '雾霾蓝', nav: '#C2DAE9', ink: '#3E5A6B', primary: '#7FA6BE', accent: '#A8C8DB', dialog: '#F2F9FC' },
  { id: 'grape', name: '葡萄紫', nav: '#DCC7E0', ink: '#5B3B53', primary: '#A57BAE', accent: '#C9A6D3', dialog: '#FBF3FC' },
  { id: 'butter', name: '奶油黄', nav: '#F5E6B8', ink: '#6B5326', primary: '#C09A55', accent: '#E7C784', dialog: '#FFFBE8' },
  { id: 'coral', name: '豆沙红', nav: '#F2C8BC', ink: '#7A4438', primary: '#C08070', accent: '#E3A695', dialog: '#FFF4F0' },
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
      review: 'a/review.svg', review_film: 'a/review_film.svg', review_book: 'a/review_book.svg', review_music: 'a/review_music.svg',
      pet: 'a/pet.svg', travel: 'a/travel.svg', recipe: 'a/recipe.svg', custom: 'a/custom.svg', todo: 'a/todo.svg'
    }
  },
  {
    id: 'b', name: '波点格纹', desc: '波点 / 方格纸',
    files: {
      diary: 'b/diary.svg', shopping: 'b/shopping.svg', drink: 'b/drink.svg',
      review: 'b/review.svg', review_film: 'b/review_film.svg', review_book: 'b/review_book.svg', review_music: 'b/review_music.svg',
      pet: 'b/pet.svg', travel: 'b/travel.svg', recipe: 'b/recipe.svg', custom: 'b/custom.svg', todo: 'b/todo.svg'
    }
  },
  {
    id: 'c', name: '蝴蝶结', desc: '爱心 / 缎带',
    files: {
      diary: 'c/diary.svg', shopping: 'c/shopping.svg', drink: 'c/drink.svg',
      review: 'c/review.svg', review_film: 'c/review_film.svg', review_book: 'c/review_book.svg', review_music: 'c/review_music.svg',
      pet: 'c/pet.svg', travel: 'c/travel.svg', recipe: 'c/recipe.svg', custom: 'c/custom.svg', todo: 'c/todo.svg'
    }
  }
]

export const DEFAULT_COVER_STYLE = 'a'

const K_COLOR = 'app_color'
const K_WALLPAPER = 'app_wallpaper'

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
  const style = coverStyleById(styleId || DEFAULT_COVER_STYLE)
  const t = style.files[type] ? type : 'custom'
  return staticFileUrl('covers/' + style.files[t])
}
