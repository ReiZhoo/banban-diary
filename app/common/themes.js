// 主题注册表：默认且当前唯一主题是「原木」。
// 页面根节点通过 :style="themeStyle" 把 token 写成 CSS 变量，:class="styleClass" 控制形态；
// 主题色（导航栏 / 弹窗颜色）在 common/appearance.js 的 COLOR_PRESETS 里切换。
// 新主题按 docs/THEME-SPEC.md 设计好后，往 THEMES 里加一条即可。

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
    '--mask': c.mask,
    '--nav-bg': t.navBar.background,
    '--nav-ink': t.navBar.frontColor
  }
}

// 导航栏文字只接受 #ffffff / #000000，按背景亮度算
function navFrontColor(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''))
  if (!m) return '#ffffff'
  const n = parseInt(m[1], 16)
  const lum = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255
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
  // 通知在页面里的子组件（如按主题取色的线稿卡）刷新
  try { uni.$emit('theme:changed', theme.id) } catch (e) {}
  return theme
}
