<template>
  <image v-if="src" class="ui-art" :class="'ui-art-' + group" :src="src" :mode="mode"></image>
</template>

<script>
// 通用图片皮肤层：群里没登记图片时组件不渲染任何东西，原 UI 保持 CSS 画法。
// 用法（页面里必须显式 import + 注册）：<ui-art group="pages" name="home" />
import { assetPath } from '@/common/ui-assets.js'

export default {
  name: 'UiArt',
  props: {
    group: { type: String, required: true },
    name: { type: String, required: true },
    mode: { type: String, default: 'widthFix' }
  },
  computed: {
    src() {
      return assetPath(this.group, this.name)
    }
  }
}
</script>

<style scoped>
.ui-art {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  pointer-events: none;
}
.ui-art-pages { z-index: 0; }
.ui-art-covers { height: 100%; z-index: 0; }
.ui-art-dialogs { height: 100%; z-index: 0; }
</style>
