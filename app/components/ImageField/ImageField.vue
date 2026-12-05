<template>
  <view class="img-field">
    <view class="thumbs" v-if="paths.length">
      <view class="thumb-box" v-for="(p, i) in paths" :key="i">
        <image class="thumb" :src="srcOf(p)" mode="aspectFill" @click="removeAt(i)"></image>
      </view>
    </view>
    <view class="ops">
      <view class="btn-hand mini" @click="pick('camera')">拍照</view>
      <view class="btn-hand mini" @click="pick('album')">相册</view>
      <text v-if="multiple" class="muted tip">可多张</text>
    </view>
    <app-ui ref="ui"></app-ui>
  </view>
</template>

<script>
import { saveImage, resolvePath, removeImage } from '@/common/store.js'
import { arrayOf } from '@/common/util.js'
import uiMixin from '@/common/ui-mixin.js'
import AppUI from '@/components/AppUI/AppUI.vue'

export default {
  name: 'ImageField',
  components: { 'app-ui': AppUI },
  mixins: [uiMixin],
  props: {
    value: { type: [String, Array], default: '' },
    multiple: { type: Boolean, default: false }
  },
  computed: {
    paths() {
      if (Array.isArray(this.value)) return this.value.filter(Boolean)
      return this.value ? [this.value] : []
    }
  },
  methods: {
    srcOf(rel) { return resolvePath(rel) },
    emit(list) {
      if (this.multiple) this.$emit('input', list)
      else this.$emit('input', list[0] || '')
    },
    pick(source) {
      const self = this
      uni.chooseImage({
        count: this.multiple ? 9 : 1,
        sourceType: [source],
        sizeType: ['compressed'],
        success(res) {
          const temps = arrayOf(res.tempFilePaths)
          let chain = Promise.resolve()
          const saved = self.paths.slice()
          temps.forEach(function (t) {
            chain = chain.then(function () {
              return saveImage(t).then(function (rel) { saved.push(rel) })
            })
          })
          chain.then(function () { self.emit(self.multiple ? saved : saved.slice(-1)) })
        }
      })
    },
    removeAt(i) {
      const self = this
      const list = this.paths.slice()
      const removed = list.splice(i, 1)[0]
      this.uiConfirm({
        title: '删掉这张图片吗？',
        confirmText: '删掉',
        cancelText: '再想想',
        danger: true
      }).then(function (ok) {
        if (!ok) return
        removeImage(removed)
        self.emit(list)
      })
    }
  }
}
</script>

<style>
.img-field { background-color: var(--card, #FFF7DE); border: 3rpx solid var(--muted, #D2BC96); border-radius: 24rpx; padding: 16rpx; }
.thumbs { display: flex; flex-wrap: wrap; }
.thumb-box { position: relative; }
.thumb { width: 150rpx; height: 150rpx; border-radius: 14rpx; border: 2rpx solid var(--muted, #D2BC96); margin: 0 12rpx 12rpx 0; }
.ops { display: flex; align-items: center; }
.mini { font-size: 24rpx; padding: 8rpx 22rpx; margin-right: 14rpx; }
.tip { margin-left: 10rpx; }
</style>
