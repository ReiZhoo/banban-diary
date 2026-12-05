<template>
  <view class="app-ui" :class="'ui-' + variant">
    <!-- 确认 / 提示弹窗 -->
    <view v-if="dialog.visible" class="ui-mask" @click="onDialogMask">
      <view class="ui-dialog" :class="'dlg-' + variant" @click.stop="noop">
        <image v-if="dialogArtSrc" class="ui-dialog-art" :src="dialogArtSrc" mode="scaleToFill"></image>
        <view v-if="variant === 'journal'" class="dlg-tape"></view>
        <view v-if="variant === 'sticker'" class="dlg-cat">
          <view class="dlg-ear l"></view><view class="dlg-ear r"></view><view class="dlg-face"></view>
        </view>
        <view class="ui-dialog-title">{{ dialog.title }}</view>
        <text v-if="dialog.content" class="ui-dialog-content">{{ dialog.content }}</text>
        <view class="ui-dialog-ops">
          <view v-if="dialog.cancelText" class="ui-btn ui-btn-ghost" @click="closeDialog(false)">{{ dialog.cancelText }}</view>
          <view class="ui-btn ui-btn-solid" :class="{ 'ui-btn-danger': dialog.danger }" @click="closeDialog(true)">{{ dialog.confirmText }}</view>
        </view>
      </view>
    </view>

    <!-- 底部操作菜单 -->
    <view v-if="sheet.visible" class="ui-mask ui-mask-bottom" @click="closeSheet(-1)">
      <view class="ui-sheet" :class="'sheet-' + variant" @click.stop="noop">
        <image v-if="sheetArtSrc" class="ui-dialog-art" :src="sheetArtSrc" mode="scaleToFill"></image>
        <view v-if="variant === 'journal'" class="sheet-head">要做点什么？</view>
        <view v-if="sheet.title" class="ui-sheet-title">{{ sheet.title }}</view>
        <view
          class="ui-sheet-item"
          v-for="(it, i) in sheet.items"
          :key="i"
          :class="{ 'ui-sheet-danger': it.danger }"
          @click="chooseSheet(i)"
        ><text v-if="variant === 'journal'" class="sheet-no">{{ i + 1 }}</text>{{ it.label }}</view>
        <view class="ui-sheet-item ui-sheet-cancel" @click="closeSheet(-1)">取消</view>
      </view>
    </view>

    <!-- 轻提示 -->
    <view v-if="toast.visible" class="ui-toast">
      <image v-if="toastArtSrc" class="ui-dialog-art" :src="toastArtSrc" mode="scaleToFill"></image>
      <text class="ui-toast-text">{{ toast.text }}</text>
    </view>

    <!-- 加载 -->
    <view v-if="loading.visible" class="ui-loading-mask">
      <view class="ui-loading">
        <view class="ui-spinner"></view>
        <text class="ui-loading-text">{{ loading.text }}</text>
      </view>
    </view>
  </view>
</template>

<script>
// 统一主题化的弹窗 / 操作菜单 / 轻提示 / 加载遮罩。
// 用法：<app-ui ref="ui" />，然后 this.$refs.ui.confirm({...}) 等（见 common/ui-mixin.js）
import { dialogArt } from '@/common/ui-assets.js'
import { getThemeId } from '@/common/themes.js'
import { uiVariant } from '@/common/theme-ui.js'

export default {
  name: 'AppUI',
  data() {
    return {
      themeId: getThemeId(),
      dialog: { visible: false, title: '', content: '', confirmText: '确定', cancelText: '', danger: false, resolve: null },
      sheet: { visible: false, title: '', items: [], resolve: null },
      toast: { visible: false, text: '' },
      loading: { visible: false, text: '' }
    }
  },
  computed: {
    variant() { return uiVariant(this.themeId, 'dialog') },
    dialogArtSrc() { return dialogArt('confirm') },
    sheetArtSrc() { return dialogArt('sheet') },
    toastArtSrc() { return dialogArt('toast') }
  },
  methods: {
    noop() {},
    // 页面切主题后由 ui-mixin 调用，弹窗结构随主题实时切换
    refreshTheme() { this.themeId = getThemeId() },
    // ---------- 弹窗 ----------
    openAlert(opts) {
      const o = opts || {}
      return this.openDialog({
        title: o.title || '提示',
        content: o.content || '',
        confirmText: o.confirmText || '知道了',
        cancelText: '',
        danger: false
      })
    },
    openConfirm(opts) {
      const o = opts || {}
      return this.openDialog({
        title: o.title || '确认',
        content: o.content || '',
        confirmText: o.confirmText || '确定',
        cancelText: o.cancelText || '取消',
        danger: !!o.danger
      })
    },
    openDialog(cfg) {
      const self = this
      // 上一个还没关闭的弹窗直接当作取消，避免 promise 悬挂
      if (this.dialog.resolve) this.dialog.resolve(false)
      this.dialog = Object.assign({}, cfg, { visible: true, resolve: null })
      return new Promise(function (resolve) {
        self.dialog.resolve = resolve
      })
    },
    closeDialog(ok) {
      const resolve = this.dialog.resolve
      this.dialog.visible = false
      this.dialog.resolve = null
      if (resolve) resolve(!!ok)
    },
    onDialogMask() {
      if (this.dialog.cancelText) this.closeDialog(false)
    },

    // ---------- 操作菜单 ----------
    openSheet(opts) {
      const self = this
      const o = opts || {}
      const items = (o.items || []).map(function (it) {
        return typeof it === 'string' ? { label: it } : it
      })
      if (!items.length) return Promise.resolve(-1)
      if (this.sheet.resolve) this.sheet.resolve(-1)
      this.sheet = { visible: true, title: o.title || '', items: items, resolve: null }
      return new Promise(function (resolve) {
        self.sheet.resolve = resolve
      })
    },
    chooseSheet(i) {
      const resolve = this.sheet.resolve
      this.sheet.visible = false
      this.sheet.resolve = null
      if (resolve) resolve(i)
    },
    closeSheet(i) {
      this.chooseSheet(typeof i === 'number' ? i : -1)
    },

    // ---------- 轻提示 ----------
    showToast(text, duration) {
      if (!text) return
      this.toast.text = String(text)
      this.toast.visible = true
      if (this._toastTimer) clearTimeout(this._toastTimer)
      const ms = duration || Math.max(1400, Math.min(2600, 700 + String(text).length * 90))
      this._toastTimer = setTimeout(() => {
        this.toast.visible = false
      }, ms)
    },

    // ---------- 加载 ----------
    showLoading(text) {
      this.loading.text = text || '处理中'
      this.loading.visible = true
    },
    hideLoading() {
      this.loading.visible = false
    }
  }
}
</script>

<style>
.app-ui { position: relative; z-index: 900; }

/* 可选图片皮肤：有图时铺在弹窗纸面上，标题/正文/按钮仍由代码绘制 */
.ui-dialog, .ui-sheet { position: relative; overflow: hidden; }
.ui-dialog-art { position: absolute; left: 0; top: 0; width: 100%; height: 100%; z-index: 0; }
.ui-dialog-title, .ui-dialog-content, .ui-dialog-ops,
.ui-sheet-title, .ui-sheet-item, .ui-toast-text { position: relative; z-index: 1; }

/* ===== 弹窗结构变体：手账 / 糖纸 ===== */
.ui-dialog.dlg-journal, .ui-dialog.dlg-sticker { overflow: visible; }
.dlg-journal { padding-top: 46rpx; }
.dlg-journal .ui-dialog-title { text-align: center; }
.dlg-journal .ui-dialog-ops { flex-direction: column; margin-top: 24rpx; }
.dlg-journal .ui-btn + .ui-btn { margin-left: 0; margin-top: 14rpx; }
.dlg-tape {
  position: absolute; left: 50%; top: -12rpx; width: 116rpx; height: 22rpx; margin-left: -58rpx;
  background-color: var(--tape, rgba(246,201,216,0.42));
  background-image: radial-gradient(rgba(255,255,255,0.7) 0 1rpx, transparent 1.5rpx);
  background-size: 10rpx 10rpx; transform: rotate(-3deg);
  border-top: 1rpx solid rgba(165,78,112,0.3); z-index: 2;
}
.sheet-journal .sheet-head {
  text-align: center; font-size: 22rpx; color: var(--ink-soft, #8A7A7E);
  padding-bottom: 12rpx; border-bottom: 2rpx dashed var(--line-soft, #D8CCC2); margin-bottom: 6rpx;
}
.sheet-journal .ui-sheet-item { text-align: left; padding-left: 62rpx; }
.sheet-no {
  position: absolute; left: 14rpx; top: 22rpx; width: 32rpx; height: 32rpx; line-height: 32rpx;
  text-align: center; border-radius: 50%; background-color: var(--primary, #A54E70);
  color: var(--primary-ink, #FFF8F2); font-size: 18rpx;
}
.ui-journal .ui-toast { transform: translateX(-50%) rotate(-1.5deg); }

.dlg-cat { position: absolute; right: 20rpx; top: -18rpx; width: 44rpx; height: 36rpx; z-index: 3; }
.dlg-ear { position: absolute; width: 16rpx; height: 16rpx; background: var(--card-soft, #FFFEFB);
  border: 1.5rpx solid var(--line, #6B5A5E); border-radius: 2rpx 8rpx 2rpx 8rpx; top: -4rpx; }
.dlg-ear.l { left: 2rpx; transform: rotate(45deg); }
.dlg-ear.r { right: 2rpx; transform: rotate(135deg); }
.dlg-face { position: absolute; left: 0; right: 0; top: 5rpx; bottom: 0;
  background-color: var(--card-soft, #FFFEFB);
  background-image:
    radial-gradient(circle at 32% 44%, var(--line, #6B5A5E) 0 2rpx, transparent 3rpx),
    radial-gradient(circle at 68% 44%, var(--line, #6B5A5E) 0 2rpx, transparent 3rpx),
    radial-gradient(ellipse at 50% 66%, var(--accent, #8FB8D4) 0 3rpx, transparent 4rpx);
  border: 1.5rpx solid var(--line, #6B5A5E);
  border-radius: 48% 48% 44% 44% / 44% 44% 56% 56%;
}

.ui-mask {
  position: fixed; left: 0; top: 0; right: 0; bottom: 0; z-index: 900;
  background-color: rgba(60, 40, 30, 0.38);
  display: flex; align-items: center; justify-content: center;
  padding: 0 40rpx;
}
.ui-mask-bottom { align-items: flex-end; padding: 0; }

.ui-dialog {
  width: 100%; max-width: 640rpx;
  background-color: var(--bg, #FDF9F0);
  border: 3rpx solid var(--line, #C9B79A);
  border-radius: 30rpx 14rpx 28rpx 16rpx / 16rpx 28rpx 14rpx 30rpx;
  padding: 34rpx 30rpx 26rpx;
  box-shadow: 0 16rpx 40rpx rgba(92, 64, 51, 0.18);
}
.ui-dialog-title { font-size: 34rpx; color: var(--ink, #6B4F3F); line-height: 1.4; }
.ui-dialog-content { display: block; margin-top: 16rpx; font-size: 27rpx; color: var(--ink-soft, #9A7B5E); line-height: 1.65; word-break: break-all; }
.ui-dialog-ops { display: flex; margin-top: 30rpx; }
.ui-btn {
  flex: 1; text-align: center; padding: 20rpx 0; font-size: 30rpx;
  border: 3rpx solid var(--line, #C9B79A); border-radius: 26rpx 10rpx 24rpx 12rpx;
  color: var(--primary, #9A6B45); background-color: transparent;
}
.ui-btn + .ui-btn { margin-left: 18rpx; }
.ui-btn-solid { background-color: var(--primary, #9A6B45); border-color: var(--primary, #9A6B45); color: var(--bg, #FDF9F0); }
.ui-btn-danger { background-color: var(--danger, #C0654A); border-color: var(--danger, #C0654A); color: var(--bg, #FDF9F0); }
.ui-btn-ghost { color: var(--primary, #9A6B45); }

.ui-sheet {
  width: 100%; background-color: var(--bg, #FDF9F0);
  border-radius: 30rpx 30rpx 0 0;
  padding: 18rpx 24rpx calc(18rpx + env(safe-area-inset-bottom));
  border-top: 3rpx solid var(--line, #C9B79A);
  box-shadow: 0 -10rpx 30rpx rgba(92, 64, 51, 0.14);
}
.ui-sheet-title { text-align: center; font-size: 24rpx; color: var(--ink-soft, #B79A72); padding: 14rpx 0 18rpx; }
.ui-sheet-item {
  text-align: center; font-size: 31rpx; color: var(--ink, #6B4F3F);
  padding: 24rpx 0; border-top: 2rpx dashed var(--line-soft, #EFE2CA);
}
.ui-sheet-item:first-child { border-top: none; }
.ui-sheet-danger { color: var(--danger, #C0654A); }
.ui-sheet-cancel { margin-top: 12rpx; color: var(--primary, #9A6B45); border-top: 3rpx solid var(--line-soft, #EFE2CA); }

.ui-toast {
  position: fixed; left: 50%; bottom: 22%;
  transform: translateX(-50%);
  max-width: 72%; padding: 18rpx 30rpx;
  background-color: rgba(60, 40, 30, 0.86);
  color: var(--card, #FFF7DE); font-size: 26rpx; line-height: 1.5;
  border-radius: 24rpx 10rpx 22rpx 12rpx;
  z-index: 1000; text-align: center;
}

.ui-loading-mask {
  position: fixed; left: 0; top: 0; right: 0; bottom: 0; z-index: 980;
  background-color: rgba(60, 40, 30, 0.18);
  display: flex; align-items: center; justify-content: center;
}
.ui-loading {
  display: flex; flex-direction: column; align-items: center;
  background-color: var(--bg, #FDF9F0); border: 3rpx solid var(--line, #C9B79A);
  border-radius: 26rpx 12rpx 24rpx 14rpx;
  padding: 28rpx 40rpx; min-width: 240rpx;
}
.ui-spinner {
  width: 44rpx; height: 44rpx; border-radius: 50%;
  border: 5rpx solid var(--line-soft, #EADCC4); border-top-color: var(--primary, #9A6B45);
  animation: ui-spin 0.9s linear infinite;
}
@keyframes ui-spin { to { transform: rotate(360deg); } }
.ui-loading-text { margin-top: 14rpx; font-size: 24rpx; color: var(--primary, #9A6B45); }
</style>
