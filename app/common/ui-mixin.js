// 主题化 UI 的页面混入：提供 uiToast / uiConfirm / uiSheet / uiLoading 与主题变量。
// 注意：<app-ui> 必须在页面里显式注册（components: { 'app-ui': AppUI }），
// mixin 里的 components 在 uni-app 编译器里看不到，会导致 ref 拿不到、静默退回原生弹窗。
// 页面用法：
//   import uiMixin from '@/common/ui-mixin.js'
//   mixins: [uiMixin]
//   <app-ui ref="ui"></app-ui>   <!-- 放在根节点里 -->
// 没挂 <app-ui> 时自动退回 uni 原生接口，保证不会白屏。

import { getThemeId, setThemeId, applyTheme, themeById, themeStyleOf, styleClassOf } from './themes.js'

export default {
  data() {
    return { themeId: getThemeId() }
  },
  computed: {
    theme() { return themeById(this.themeId) },
    themeStyle() { return themeStyleOf(this.theme) },
    styleClass() { return styleClassOf(this.theme) }
  },
  mounted() {
    this.syncTheme()
  },
  methods: {
    // 页面 onShow 里调一次，保证从设置页换主题回来后当前页也更新
    syncTheme() {
      const id = getThemeId()
      if (id !== this.themeId) this.themeId = id
      applyTheme(id)
    },
    switchTheme(id) {
      this.themeId = setThemeId(id)
      applyTheme(this.themeId)
      return this.theme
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
