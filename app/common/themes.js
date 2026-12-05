// 主题注册表：一套主题 = 一组纸张/墨色/点缀色 token + 导航栏颜色。
// 页面根节点通过 :style="themeStyle" 把 token 写成 CSS 变量，样式里用 var(--x, 默认值) 读取。
// 新增主题只要往 THEMES 里加一条，设置页会自动出现。

export const THEMES = [
  {
    id: 'wood',
    name: '原木',
    desc: '米白纸 + 棕墨',
    navBar: { background: '#8A5A3C', frontColor: '#FFF7DE' },
    style: { id: 'classic', coverDeco: 'keep', coverShape: 'hand', coverTexture: 'dots', cardShape: 'hand', tape: true, shadow: 'soft' },
    colors: {
      bg: '#FDF9F0',
      bgSoft: '#FBF4E4',
      card: '#FFF7DE',
      cardSoft: '#FFFDF7',
      ink: '#6B4F3F',
      inkStrong: '#4F3A2E',
      inkSoft: '#9A7B5E',
      muted: '#D2BC96',
      line: '#C9B79A',
      lineSoft: '#EFE2CA',
      primary: '#8F5F3B',
      primaryInk: '#FDF9F0',
      accent: '#E09A66',
      green: '#A5B494',
      danger: '#C0654A',
      tape: 'rgba(224,154,102,0.35)',
      paperLine: 'rgba(210,188,150,0.12)',
      mask: 'rgba(60,40,30,0.38)'
    }
  },
  {
    id: 'sakura',
    name: '樱花',
    desc: '淡粉纸 + 豆沙墨',
    navBar: { background: '#9E6A72', frontColor: '#FFF7F5' },
    style: { id: 'sticker', coverDeco: 'tabs', coverShape: 'soft', coverTexture: 'plain', cardShape: 'soft', tape: true, shadow: 'soft' },
    colors: {
      bg: '#FFF6F4',
      bgSoft: '#FCEBE8',
      card: '#FFF0EC',
      cardSoft: '#FFF9F7',
      ink: '#6B4A4A',
      inkStrong: '#503434',
      inkSoft: '#9A7070',
      muted: '#D9B8B3',
      line: '#D8B3AE',
      lineSoft: '#F2DDD9',
      primary: '#9E5A66',
      primaryInk: '#FFF9F7',
      accent: '#E39AA1',
      green: '#A8B99A',
      danger: '#B85B4F',
      tape: 'rgba(227,154,161,0.35)',
      paperLine: 'rgba(216,179,174,0.16)',
      mask: 'rgba(60,40,30,0.38)'
    }
  },
  {
    id: 'mint',
    name: '薄荷',
    desc: '冷白纸 + 竹青墨',
    navBar: { background: '#4F7A61', frontColor: '#F4FAF4' },
    style: { id: 'minimal', coverDeco: 'none', coverShape: 'square', coverTexture: 'ruled', cardShape: 'sharp', tape: false, shadow: 'none' },
    colors: {
      bg: '#EEF6EE',
      bgSoft: '#E4F1E5',
      card: '#F8FDF8',
      cardSoft: '#FCFEFC',
      ink: '#3F5A4A',
      inkStrong: '#2E4438',
      inkSoft: '#6F8B7A',
      muted: '#B7CBBB',
      line: '#B9CDBC',
      lineSoft: '#DCEADF',
      primary: '#4C7A60',
      primaryInk: '#F8FDF8',
      accent: '#7FB08D',
      green: '#8FB07F',
      danger: '#B45B4B',
      tape: 'rgba(127,176,141,0.30)',
      paperLine: 'rgba(150,180,155,0.14)',
      mask: 'rgba(30,50,40,0.35)'
    }
  },
  {
    id: 'cream',
    name: '奶油',
    desc: '奶油黄 + 焦糖墨',
    navBar: { background: '#8A5A3C', frontColor: '#FFF9EC' },
    style: { id: 'vintage', coverDeco: 'strap', coverShape: 'soft', coverTexture: 'grid', cardShape: 'soft', tape: true, shadow: 'hard' },
    colors: {
      bg: '#FFF9EC',
      bgSoft: '#FDF0D8',
      card: '#FFFCF0',
      cardSoft: '#FFFEF8',
      ink: '#5E4630',
      inkStrong: '#46321F',
      inkSoft: '#92785A',
      muted: '#D8C09C',
      line: '#DCC49E',
      lineSoft: '#F0E1C6',
      primary: '#96622F',
      primaryInk: '#FFFCF0',
      accent: '#D99A5B',
      green: '#A8B08A',
      danger: '#B25A46',
      tape: 'rgba(217,154,91,0.32)',
      paperLine: 'rgba(216,196,158,0.14)',
      mask: 'rgba(60,45,30,0.36)'
    }
  },
  {
    id: 'wisteria',
    name: '紫藤',
    desc: '薄雾紫纸 + 梅子墨',
    navBar: { background: '#6C4960', frontColor: '#FFF9F0' },
    style: { id: 'sticker', coverDeco: 'tabs', coverShape: 'soft', coverTexture: 'plain', cardShape: 'soft', tape: true, shadow: 'soft' },
    colors: {
      bg: '#F5F0FA',
      bgSoft: '#ECE4F4',
      card: '#FFFAEC',
      cardSoft: '#FFFDF6',
      ink: '#5B3B53',
      inkStrong: '#432B40',
      inkSoft: '#8A687B',
      muted: '#C6B3C3',
      line: '#D7C3D4',
      lineSoft: '#EFE3EC',
      primary: '#7A4E69',
      primaryInk: '#FFF9F0',
      accent: '#E7A2B7',
      green: '#A3B790',
      danger: '#B64F44',
      tape: 'rgba(231,162,183,0.35)',
      paperLine: 'rgba(122,78,105,0.10)',
      mask: 'rgba(52,36,49,0.38)'
    },
    // 可选：9 类本子的封面纸色；缺省时沿用 covers.js 的默认配色。
    covers: {
      diary: { bg: '#E4DDF3', ink: '#58446F' },
      shopping: { bg: '#E8C9D3', ink: '#7A4658' },
      drink: { bg: '#DDEBD8', ink: '#4F6A56' },
      review: { bg: '#F3E7D4', ink: '#7D5A45' },
      pet: { bg: '#F8DDCB', ink: '#8E4F39' },
      travel: { bg: '#DDE8D0', ink: '#516A45' },
      recipe: { bg: '#F7E8B8', ink: '#8C5B22' },
      custom: { bg: '#E9E1EE', ink: '#5D4660' },
      todo: { bg: '#F6DAD5', ink: '#9C493F' }
    }
  },
  {
    id: 'ghibli',
    name: '吉卜力',
    desc: '暖阳草原 + 森林墨',
    navBar: { background: '#3E5942', frontColor: '#FFFDF2' },
    style: { id: 'classic', coverDeco: 'keep', coverShape: 'hand', coverTexture: 'dots', cardShape: 'hand', tape: true, shadow: 'soft' },
    colors: {
      bg: '#F1F0DE',
      bgSoft: '#E7E5D1',
      card: '#FFFDF0',
      cardSoft: '#FFFEF8',
      ink: '#3B4637',
      inkStrong: '#2C372B',
      inkSoft: '#6D7A5F',
      muted: '#B3B69A',
      line: '#C7C3A6',
      lineSoft: '#E4E0C8',
      primary: '#4E6B45',
      primaryInk: '#FFFDF2',
      accent: '#D9A441',
      green: '#93AC72',
      danger: '#B0523D',
      tape: 'rgba(127,166,180,0.35)',
      paperLine: 'rgba(78,107,69,0.10)',
      mask: 'rgba(34,44,36,0.38)'
    },
    // 可选：9 类本子的封面纸色；缺省时沿用 covers.js 的默认配色。
    covers: {
      diary: { bg: '#DDE8C6', ink: '#4A653E' },
      shopping: { bg: '#E8C3A8', ink: '#6F3F28' },
      drink: { bg: '#D6E7EC', ink: '#47616B' },
      review: { bg: '#F2E7CE', ink: '#725638' },
      pet: { bg: '#F6E1B8', ink: '#805026' },
      travel: { bg: '#CBDBBF', ink: '#455E41' },
      recipe: { bg: '#F2D78A', ink: '#725019' },
      custom: { bg: '#E3E3D5', ink: '#545845' },
      todo: { bg: '#EBC9C2', ink: '#823D35' }
    }
  }
]

export const DEFAULT_THEME = 'wood'

// 主题的「本子设计风格」：装帧、封面形状/纹理、卡片形状、胶带、阴影
export const STYLE_IDS = ['classic', 'sticker', 'minimal', 'vintage']

export function styleClassOf(theme) {
  const t = theme || themeById(DEFAULT_THEME)
  const id = (t.style && t.style.id) || 'classic'
  return 'style-' + id
}
const STORAGE_KEY = 'app_theme'

export function themeById(id) {
  for (let i = 0; i < THEMES.length; i++) {
    if (THEMES[i].id === id) return THEMES[i]
  }
  return THEMES[0]
}

export function getThemeId() {
  try {
    const saved = uni.getStorageSync(STORAGE_KEY)
    if (saved && themeById(saved).id === saved) return saved
  } catch (e) {}
  return DEFAULT_THEME
}

export function setThemeId(id) {
  const theme = themeById(id)
  try { uni.setStorageSync(STORAGE_KEY, theme.id) } catch (e) {}
  return theme.id
}

// 把主题 token 变成 CSS 变量对象，绑到页面根节点上
export function themeStyleOf(theme) {
  const t = theme || themeById(DEFAULT_THEME)
  const c = t.colors
  return {
    '--bg': c.bg,
    '--bg-soft': c.bgSoft,
    '--card': c.card,
    '--card-soft': c.cardSoft,
    '--ink': c.ink,
    '--ink-strong': c.inkStrong,
    '--ink-soft': c.inkSoft,
    '--muted': c.muted,
    '--line': c.line,
    '--line-soft': c.lineSoft,
    '--primary': c.primary,
    '--primary-ink': c.primaryInk,
    '--accent': c.accent,
    '--green': c.green,
    '--danger': c.danger,
    '--tape': c.tape,
    '--paper-line': c.paperLine,
    '--mask': c.mask
  }
}

// 导航栏文字只接受 #ffffff / #000000，按背景亮度算
function navFrontColor(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''))
  if (!m) return '#ffffff'
  const n = parseInt(m[1], 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  return lum < 0.55 ? '#ffffff' : '#000000'
}

// 应用主题到系统层：导航栏、窗口底色（页面内的颜色由 CSS 变量负责）
export function applyTheme(id) {
  const theme = themeById(id)
  try {
    uni.setNavigationBarColor({
      frontColor: navFrontColor(theme.navBar.background),
      backgroundColor: theme.navBar.background,
      animation: { duration: 0 }
    })
  } catch (e) {}
  try {
    uni.setBackgroundColor({
      backgroundColor: theme.colors.bg,
      backgroundColorTop: theme.colors.bg,
      backgroundColorBottom: theme.colors.bg
    })
  } catch (e) {}
  return theme
}
