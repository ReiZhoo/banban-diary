// 主题化 UI 的页面混入：提供 uiToast / uiConfirm / uiSheet / uiLoading，
// 以及外观（主题色 / 壁纸 / 本子样式）的变量与切换方法。
// 注意：<app-ui> 必须在页面里显式注册（components: { 'app-ui': AppUI }），
// mixin 里的 components 在 uni-app 编译器里看不到，会导致 ref 拿不到、静默退回原生弹窗。
// 页面用法：
//   import uiMixin from '@/common/ui-mixin.js'
//   mixins: [uiMixin]
//   <app-ui ref="ui"></app-ui>   <!-- 放在根节点里 -->
//   <view class="paper-lines" :style="wallpaperStyle"></view>
// 没挂 <app-ui> 时自动退回 uni 原生接口，保证不会白屏。

import { getThemeId, applyTheme, themeById, themeStyleOf, styleClassOf } from './themes.js'
import {
  colorById, getColorId, setColorId, getWallpaperId, setWallpaperId,
  getCoverStyleId, setCoverStyleId, wallpaperById, coverStyleById, staticFileUrl
} from './appearance.js'

function navFrontColor(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''))
  if (!m) return '#ffffff'
  const n = parseInt(m[1], 16)
  const lum = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255
  return lum < 0.55 ? '#ffffff' : '#000000'
}

export default {
  data() {
    return {
      themeId: getThemeId(),
      colorId: getColorId(),
      wallpaperId: getWallpaperId(),
      coverStyleId: getCoverStyleId()
    }
  },
  computed: {
    theme() { return themeById(this.themeId) },
    colorTheme() { return colorById(this.colorId) },
    themeStyle() {
      const base = themeStyleOf(this.theme)
      const c = this.colorTheme
      return Object.assign({}, base, {
        '--primary': c.primary,
        '--primary-ink': '#FFFDF7',
        '--accent': c.accent,
        '--dialog-bg': c.dialog,
        '--nav-bg': c.nav,
        '--nav-ink': '#FFF7DE'
      })
    },
    styleClass() { return styleClassOf(this.theme) },
    coverStyle() { return coverStyleById(this.coverStyleId) },
    wallpaperStyle() {
      const w = wallpaperById(this.wallpaperId)
      if (!w || !w.file) return {}
      return {
        backgroundImage: 'url("' + staticFileUrl(w.file) + '")',
        backgroundSize: 'cover',
        backgroundPosition: 'center center',
        backgroundRepeat: 'no-repeat'
      }
    }
  },
  mounted() {
    this.syncTheme()
  },
  methods: {
    // 页面 onShow 里调一次，保证从设置页换外观回来后当前页也更新
    syncTheme() {
      this.themeId = getThemeId()
      this.colorId = getColorId()
      this.wallpaperId = getWallpaperId()
      this.coverStyleId = getCoverStyleId()
      applyTheme(this.themeId)
      this.applyNavColor(this.colorTheme)
    },
    applyNavColor(c) {
      try {
        uni.setNavigationBarColor({
          frontColor: navFrontColor(c.nav),
          backgroundColor: c.nav || '#8A5A3C'
        })
      } catch (e) {}
    },
    setColorTheme(id) {
      this.colorId = setColorId(id)
      this.applyNavColor(this.colorTheme)
      return this.colorTheme
    },
    setWallpaperTheme(id) {
      this.wallpaperId = setWallpaperId(id)
      return wallpaperById(this.wallpaperId)
    },
    setCoverStyleTheme(id) {
      this.coverStyleId = setCoverStyleId(id)
      return coverStyleById(this.coverStyleId)
    },
    uiToast(text, duration) {
      const ui = this.$refs.ui
      if (ui && ui.showToast) ui.showToast(text, duration)
      else uni.showToast({ title: String(text || ''), icon: 'none' })
    },
    uiAlert(opts) {
      const ui = this.$refs.ui
      const o = opts || {}
      if (ui && ui.openAlert) return ui.openAlert(o)
      uni.showModal({ title: o.title || '提示', content: o.content || '', showCancel: false })
      return Promise.resolve(true)
    },
    uiConfirm(opts) {
      const ui = this.$refs.ui
      const o = opts || {}
      if (ui && ui.openConfirm) return ui.openConfirm(o)
      return new Promise(function (resolve) {
        uni.showModal({
          title: o.title || '确认',
          content: o.content || '',
          confirmText: o.confirmText || '确定',
          cancelText: o.cancelText || '取消',
          confirmColor: o.danger ? '#C0654A' : '#9A6B45',
          success(res) { resolve(!!res.confirm) },
          fail() { resolve(false) }
        })
      })
    },
    uiSheet(opts) {
      const ui = this.$refs.ui
      const o = opts || {}
      if (ui && ui.openSheet) return ui.openSheet(o)
      const list = (o.items || []).map(function (it) {
        return typeof it === 'string' ? it : it.label
      })
      return new Promise(function (resolve) {
        uni.showActionSheet({
          itemList: list,
          success(res) { resolve(res.tapIndex) },
          fail() { resolve(-1) }
        })
      })
    },
    uiLoading(text) {
      const ui = this.$refs.ui
      if (ui && ui.showLoading) ui.showLoading(text)
      else uni.showLoading({ title: text || '处理中' })
    },
    uiHideLoading() {
      const ui = this.$refs.ui
      if (ui && ui.hideLoading) ui.hideLoading()
      else uni.hideLoading()
    }
  }
}
