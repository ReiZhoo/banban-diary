// 主题化 UI 的页面混入：注册 <app-ui>，并给页面提供 uiToast / uiConfirm / uiSheet / uiLoading。
// 页面用法：
//   import uiMixin from '@/common/ui-mixin.js'
//   mixins: [uiMixin]
//   <app-ui ref="ui"></app-ui>   <!-- 放在根节点里 -->
// 没挂 <app-ui> 时自动退回 uni 原生接口，保证不会白屏。

import AppUI from '@/components/AppUI/AppUI.vue'

export default {
  components: { AppUI },
  methods: {
    uiToast(text, duration) {
      const ui = this.$refs.ui
      if (ui && ui.toast) ui.toast(text, duration)
      else uni.showToast({ title: String(text || ''), icon: 'none' })
    },
    uiAlert(opts) {
      const ui = this.$refs.ui
      const o = opts || {}
      if (ui && ui.alert) return ui.alert(o)
      uni.showModal({ title: o.title || '提示', content: o.content || '', showCancel: false })
      return Promise.resolve(true)
    },
    uiConfirm(opts) {
      const ui = this.$refs.ui
      const o = opts || {}
      if (ui && ui.confirm) return ui.confirm(o)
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
      if (ui && ui.sheet) return ui.sheet(o)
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
      if (ui && ui.loading) ui.loading(text)
      else uni.showLoading({ title: text || '处理中' })
    },
    uiHideLoading() {
      const ui = this.$refs.ui
      if (ui && ui.hideLoading) ui.hideLoading()
      else uni.hideLoading()
    }
  }
}
