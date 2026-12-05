<template>
  <view class="block-view">
    <view v-for="(b, i) in blocks" :key="'b' + i">
      <view v-if="b.t === 'text'" class="bv-text">
        <text class="bv-line" v-for="(line, j) in linesOf(b.v)" :key="'l' + j">{{ line }}</text>
      </view>
      <image
        v-else
        class="bv-img"
        :src="srcOf(b.v)"
        mode="widthFix"
      ></image>
    </view>
  </view>
</template>

<script>
import { normalizeBlocks } from '@/common/blocks.js'
import { resolvePath } from '@/common/store.js'
import { trimText } from '@/common/util.js'

export default {
  name: 'BlockView',
  props: {
    value: { type: Array, default: function () { return [] } },
    compact: { type: Boolean, default: false }
  },
  computed: {
    blocks() {
      return normalizeBlocks(this.value).filter(function (b) {
        return b.t === 'img' || trimText(b.v).length > 0
      })
    }
  },
  methods: {
    srcOf(rel) { return resolvePath(rel) },
    linesOf(text) {
      const t = typeof text === 'string' ? text.replace(/\r\n/g, '\n') : ''
      const arr = t.split('\n')
      return arr.length ? arr : ['']
    }
  }
}
</script>

<style>
.block-view { display: flex; flex-direction: column; }
.bv-text { margin-bottom: 8rpx; }
.bv-line { display: block; font-size: 30rpx; line-height: 1.7; color: var(--ink, #6B4F3F); word-break: break-all; }
.bv-img { width: 100%; border-radius: 14rpx; margin: 8rpx 0; border: 2rpx solid var(--muted, #D2BC96); }
</style>
