<template>
  <image
    class="sticker"
    :src="src"
    mode="aspectFit"
    :style="{
      width: size + 'rpx',
      height: size + 'rpx',
      opacity: opacity,
      transform: rotate ? 'rotate(' + rotate + 'deg)' : 'none'
    }"
  ></image>
</template>

<script>
import { staticFileUrl } from '@/common/appearance.js'

// 手绘贴纸（SVG）：static/stickers/<name>.svg，用作图标 / 装饰。
export default {
  name: 'Sticker',
  props: {
    name: { type: String, default: '' },
    size: { type: [Number, String], default: 64 },
    opacity: { type: [Number, String], default: 1 },
    rotate: { type: [Number, String], default: 0 }
  },
  computed: {
    src() {
      if (!this.name) return ''
      const file = /\.svg$/i.test(this.name) ? this.name : this.name + '.svg'
      return staticFileUrl('stickers/' + file)
    }
  }
}
</script>

<style>
.sticker { flex-shrink: 0; }
</style>
