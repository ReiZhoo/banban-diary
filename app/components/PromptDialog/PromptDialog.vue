<template>
  <view v-if="visible" class="mask" @click="onMask">
    <view class="dialog" @click.stop="noop">
      <view class="dlg-title">{{ title }}</view>
      <input
        class="ipt"
        v-model="text"
        :placeholder="placeholder"
        :maxlength="maxlength"
        :focus="visible"
        confirm-type="done"
        :adjust-position="true"
      />
      <view class="dlg-row">
        <view class="btn-hand half" @click="cancel">取消</view>
        <view class="btn-hand btn-hand-primary half" @click="confirm">确定</view>
      </view>
      <text v-if="error" class="dlg-error">{{ error }}</text>
    </view>
  </view>
</template>

<script>
export default {
  name: 'PromptDialog',
  props: {
    visible: { type: Boolean, default: false },
    title: { type: String, default: '' },
    placeholder: { type: String, default: '' },
    value: { type: String, default: '' },
    maxlength: { type: Number, default: 30 },
    allowEmpty: { type: Boolean, default: false }
  },
  data() {
    return { text: '', error: '' }
  },
  watch: {
    visible(v) {
      if (!v) return
      this.text = this.value || ''
      this.error = ''
    },
    value(v) { if (this.visible) this.text = v || '' }
  },
  methods: {
    noop() {},
    onMask() { this.cancel() },
    cancel() { this.$emit('cancel') },
    confirm() {
      const v = (this.text || '').replace(/^\s+|\s+$/g, '')
      if (!v && !this.allowEmpty) {
        this.error = '写点什么吧'
        return
      }
      this.error = ''
      this.$emit('confirm', v)
    }
  }
}
</script>

<style>
.mask {
  position: fixed; left: 0; top: 0; right: 0; bottom: 0; z-index: 940;
  background-color: rgba(60, 40, 30, 0.35);
  display: flex; align-items: flex-start; justify-content: center;
  padding-top: 16vh;
}
.dialog {
  width: 660rpx; background-color: var(--dialog-bg, #FDF9F0);
  border: 3rpx solid var(--muted, #D2BC96);
  border-radius: 34rpx 12rpx 30rpx 14rpx / 14rpx 30rpx 12rpx 34rpx;
  padding: 34rpx 30rpx 30rpx;
}
.dlg-title { font-size: 34rpx; color: var(--ink, #6B4F3F); margin-bottom: 26rpx; text-align: center; }
.ipt {
  background-color: var(--card, #FFF7DE); border: 3rpx solid var(--muted, #D2BC96);
  border-radius: 20rpx; padding: 22rpx 24rpx; width: 100%;
  font-size: 38rpx; height: 104rpx; color: var(--ink, #6B4F3F);
}
.dlg-row { display: flex; margin-top: 30rpx; }
.half { flex: 1; margin: 0 10rpx; }
.dlg-error { display: block; text-align: center; font-size: 22rpx; color: var(--danger, #C0654A); margin-top: 12rpx; }
</style>
