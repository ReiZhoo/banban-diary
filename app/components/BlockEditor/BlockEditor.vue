<template>
  <view class="block-editor">
    <view class="blk" v-for="(b, i) in blocks" :key="i">
      <textarea
        v-if="b.t === 'text'"
        class="blk-text"
        :value="b.v"
        :placeholder="placeholder"
        auto-height
        :maxlength="-1"
        @input="onText(i, $event)"
      ></textarea>
      <view v-else class="blk-img-box">
        <image class="blk-img" :src="srcOf(b.v)" mode="widthFix"></image>
        <view class="blk-del" @click.stop="removeAt(i)">✕</view>
      </view>
    </view>
    <view class="blk-ops">
      <view class="btn-hand mini" @click="addText">＋文字</view>
      <view class="btn-hand mini" @click="addImage">＋图片</view>
    </view>
  </view>
</template>

<script>
import { normalizeBlocks, textBlock, imageBlock } from '@/common/blocks.js'
import { saveImage, resolvePath } from '@/common/store.js'

export default {
  name: 'BlockEditor',
  props: {
    value: { type: Array, default: function () { return [] } },
    placeholder: { type: String, default: '' }
  },
  computed: {
    blocks() {
      const list = normalizeBlocks(this.value)
      if (!list.length) return [{ t: 'text', v: '' }]
      const last = list[list.length - 1]
      if (last.t !== 'text') return list.concat([textBlock('')])
      return list
    }
  },
  methods: {
    srcOf(rel) {
      return resolvePath(rel)
    },
    emit(list) {
      this.$emit('input', normalizeBlocks(list))
    },
    onText(i, e) {
      const list = this.blocks.slice()
      if (list[i] && list[i].t === 'text') {
        list[i] = textBlock(e.detail.value)
        this.emit(list)
      }
    },
    addText() {
      this.emit(this.blocks.concat([textBlock('')]))
    },
    addImage() {
      const self = this
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        success(res) {
          const temp = res.tempFilePaths && res.tempFilePaths[0]
          if (!temp) return
          saveImage(temp).then(function (rel) {
            self.emit(self.blocks.concat([imageBlock(rel)]))
          })
        }
      })
    },
    removeAt(i) {
      const list = this.blocks.slice()
      list.splice(i, 1)
      this.emit(list)
    }
  }
}
</script>

<style>
.block-editor { background-color: var(--card, #FFF7DE); border: 3rpx solid var(--muted, #D2BC96); border-radius: 24rpx; padding: 18rpx; }
.blk { margin-bottom: 12rpx; }
.blk-text {
  width: 100%; min-height: 120rpx; font-size: 30rpx; line-height: 1.7;
  color: var(--ink, #6B4F3F); background-color: transparent;
}
.blk-img-box { position: relative; display: inline-block; }
.blk-img { width: 420rpx; border-radius: 14rpx; border: 2rpx solid var(--muted, #D2BC96); }
.blk-del {
  position: absolute; right: -14rpx; top: -14rpx; width: 48rpx; height: 48rpx;
  line-height: 44rpx; text-align: center; border-radius: 50%;
  background-color: var(--danger, #C0654A); color: var(--card, #FFF7DE); font-size: 26rpx;
}
.blk-ops { display: flex; margin-top: 8rpx; }
.mini { font-size: 24rpx; padding: 8rpx 22rpx; margin-right: 14rpx; }
</style>
