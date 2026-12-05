<template>
  <view class="nbc" :class="'nbc-' + mode">
    <view class="nbc-stage">
      <view class="nbc-pages" :style="{ backgroundColor: c.page, borderColor: c.pageEdge }"></view>
      <view class="nbc-board" :class="'shape-' + shape" :style="{ backgroundColor: c.bg, borderColor: c.ink }">
        <view class="nbc-texture" :class="'tex-' + texture" :style="{ backgroundImage: texture === 'dots' ? dots : '' }"></view>

        <view class="nbc-spiral" v-if="deco === 'spiral'">
          <view class="spiral-ring" v-for="n in 6" :key="n" :style="{ borderColor: c.ink }"></view>
        </view>

        <view class="nbc-tabs" v-if="deco === 'tabs'">
          <view class="side-tab" v-for="n in 3" :key="n" :style="{ backgroundColor: tabColor(n) }"></view>
        </view>

        <view class="nbc-strap" v-if="deco === 'strap'" :style="{ backgroundColor: c.ink }">
          <view class="strap-buckle" :style="{ borderColor: c.bg }"></view>
        </view>

        <view class="nbc-clip" v-if="deco === 'clip'" :style="{ backgroundColor: c.label, borderColor: c.ink }"></view>

        <view class="nbc-tape" v-if="deco !== 'none'" :style="{ backgroundColor: c.tape }"></view>

        <view class="nbc-label" :class="'label-' + shape" :style="{ backgroundColor: c.label, borderColor: c.ink }">
          <text class="nbc-mark" :style="{ color: c.labelInk }">{{ c.mark }}</text>
        </view>

        <text class="nbc-doodle" :style="{ color: c.ink }">{{ c.doodle }}</text>
        <text class="nbc-type" :style="{ color: c.ink }">{{ typeText }}</text>
      </view>

      <view class="nbc-charm" v-if="c.charm && mode === 'full'">
        <view class="charm-chain" :style="{ borderColor: c.ink }"></view>
        <text class="charm-char" :style="{ color: c.ink }">{{ c.charm }}</text>
      </view>

      <text class="nbc-sticker" v-if="mode === 'full'" :style="{ color: c.ink }">{{ c.sticker }}</text>
    </view>

    <text class="nbc-name" v-if="showName">{{ displayTitle }}</text>
    <text class="nbc-count" v-if="showCount">{{ count }} 条</text>
  </view>
</template>

<script>
import { coverOfNotebook, normalizeCoverText } from '@/common/covers.js'
import { fullLabel } from '@/common/schema.js'

export default {
  name: 'NotebookCover',
  props: {
    notebook: { type: Object, default: function () { return null } },
    typeKey: { type: String, default: '' },
    kind: { type: String, default: '' },
    title: { type: String, default: '' },
    count: { type: Number, default: 0 },
    mode: { type: String, default: 'full' },
    showName: { type: Boolean, default: true },
    showCount: { type: Boolean, default: true },
    // 当前主题（含 style 设计风格）；不传则用默认手绘风
    theme: { type: Object, default: function () { return null } }
  },
  computed: {
    st() {
      return (this.theme && this.theme.style) ? this.theme.style : {
        id: 'classic', coverDeco: 'keep', coverShape: 'hand', coverTexture: 'dots'
      }
    },
    deco() {
      return this.st.coverDeco === 'keep' ? this.c.deco : this.st.coverDeco
    },
    shape() { return this.st.coverShape || 'hand' },
    texture() { return this.st.coverTexture || 'dots' },
    nb() {
      if (this.notebook) return this.notebook
      if (!this.typeKey) return null
      return { type: this.typeKey, kind: this.kind, title: this.title }
    },
    c() {
      const nb = this.nb
      if (!nb) return coverOfNotebook(null)
      // 显式读 coverText，改封面字时 computed 才会重算（否则只改同一个对象不会触发）
      const text = normalizeCoverText(nb.coverText)
      const cover = coverOfNotebook(nb)
      // 主题可覆盖某类本子的封面纸色（可选）
      const themeCovers = this.theme && this.theme.covers
      const ov = themeCovers && themeCovers[nb.type]
      if (ov && ov.bg) {
        cover.bg = ov.bg
        cover.ink = ov.ink || cover.ink
        cover.label = '#FFFDF7'
        cover.labelInk = cover.ink
        cover.tape = 'rgba(255,255,255,0.35)'
      }
      if (text) cover.mark = text
      return cover
    },
    displayTitle() {
      if (this.title) return this.title
      return (this.nb && this.nb.title) || ''
    },
    typeText() {
      if (!this.nb) return ''
      return fullLabel(this.nb.type, this.nb.kind)
    },
    dots() {
      const color = this.c.ink
      return 'radial-gradient(circle, ' + color + ' 0 3rpx, transparent 4rpx)'
    }
  },
  methods: {
    tabColor(n) {
      const palette = ['#F7C9C9', '#F6E2A8', '#CFE0C0', '#CFE0EE']
      return palette[(n - 1) % palette.length]
    }
  }
}
</script>

<style>
.nbc { display: flex; flex-direction: column; align-items: center; width: 100%; }
.nbc-stage { position: relative; width: 100%; padding: 10rpx 0 0; }
.nbc-mini .nbc-stage { width: 96rpx; }

/* 内页：露在封面右下的一叠纸 */
.nbc-pages {
  position: absolute; left: 8rpx; top: 16rpx; right: -6rpx; bottom: -8rpx;
  border: 2rpx solid #E8DCC6; border-radius: 14rpx 34rpx 14rpx 30rpx / 30rpx 14rpx 34rpx 14rpx;
  opacity: 0.9;
}
.nbc-board {
  position: relative; width: 100%; height: 300rpx; overflow: hidden;
  border: 4rpx solid var(--primary, #9A6B45);
  border-radius: 12rpx 30rpx 14rpx 28rpx / 28rpx 14rpx 30rpx 12rpx;
  box-shadow: 3rpx 6rpx 0 rgba(154, 107, 69, 0.16);
  display: flex; align-items: center; justify-content: center;
}
.nbc-mini .nbc-board { height: 96rpx; border-width: 3rpx; border-radius: 8rpx 18rpx 8rpx 16rpx; box-shadow: none; }

/* 封面底纹：波点 / 横线 / 方格 / 纯色，由主题风格决定 */
.nbc-texture {
  position: absolute; left: 0; top: 0; right: 0; bottom: 0;
  background-size: 34rpx 34rpx; opacity: 0.16;
}
.tex-dots { opacity: 0.16; }
.tex-ruled {
  background-image: repeating-linear-gradient(to bottom, transparent 0 26rpx, rgba(63, 90, 74, 0.18) 26rpx 28rpx);
  opacity: 1;
}
.tex-grid {
  background-image:
    repeating-linear-gradient(to bottom, transparent 0 26rpx, rgba(94, 70, 48, 0.14) 26rpx 27rpx),
    repeating-linear-gradient(to right, transparent 0 26rpx, rgba(94, 70, 48, 0.10) 26rpx 27rpx);
  background-size: 27rpx 27rpx;
  opacity: 1;
}
.tex-plain { display: none; }

/* 封面形状：手绘 / 圆角 / 直角 */
.shape-soft .nbc-board { border-radius: 24rpx; }
.shape-square .nbc-board { border-radius: 6rpx; border-width: 3rpx; }
.shape-soft .nbc-pages { border-radius: 24rpx; }
.shape-square .nbc-pages { border-radius: 6rpx; }

/* 线圈装订 */
.nbc-spiral {
  position: absolute; left: 6rpx; top: 10rpx; bottom: 10rpx; width: 30rpx;
  display: flex; flex-direction: column; justify-content: space-around; align-items: center;
}
.spiral-ring {
  width: 26rpx; height: 20rpx; border: 3rpx solid var(--primary, #9A6B45); border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.55);
}

/* 侧边索引贴 */
.nbc-tabs { position: absolute; right: 8rpx; top: 26rpx; display: flex; flex-direction: column; }
.side-tab { width: 26rpx; height: 46rpx; margin-bottom: 8rpx; border-radius: 6rpx 12rpx 12rpx 6rpx; opacity: 0.9; }

/* 皮筋绑带 */
.nbc-strap {
  position: absolute; right: 54rpx; top: 0; bottom: 0; width: 22rpx;
  opacity: 0.55; border-radius: 6rpx;
}
.strap-buckle {
  position: absolute; left: -8rpx; top: 44%; width: 38rpx; height: 34rpx;
  border: 4rpx solid var(--card, #FFF7DE); border-radius: 8rpx; background-color: transparent;
}

/* 夹子 */
.nbc-clip {
  position: absolute; top: -4rpx; left: 50%; margin-left: -26rpx;
  width: 52rpx; height: 30rpx; border: 3rpx solid var(--primary, #9A6B45); border-radius: 6rpx 6rpx 10rpx 10rpx;
}

/* 胶带 */
.nbc-tape {
  position: absolute; top: 14rpx; left: -16rpx; width: 120rpx; height: 30rpx;
  transform: rotate(-8deg); border-radius: 3rpx;
  z-index: 1;
}
.nbc-mini .nbc-tape { width: 60rpx; height: 16rpx; top: 6rpx; }

/* 封面标签 */
.nbc-label {
  position: relative; z-index: 3;
  min-width: 124rpx; padding: 12rpx 18rpx;
  border: 3rpx solid var(--primary, #9A6B45); border-radius: 10rpx 20rpx 12rpx 18rpx;
  display: flex; align-items: center; justify-content: center;
  transform: rotate(-2.5deg);
  box-shadow: 2rpx 3rpx 0 rgba(154, 107, 69, 0.2);
}
.nbc-mark { font-size: 50rpx; line-height: 1.05; }
.nbc-mini .nbc-label { min-width: 44rpx; padding: 2rpx 6rpx; border-width: 2rpx; box-shadow: none; }
.nbc-mini .nbc-mark { font-size: 26rpx; }
.label-soft { border-radius: 20rpx; transform: rotate(-1deg); }
.label-square { border-radius: 4rpx; transform: none; box-shadow: none; }
.nbc-mini .label-square { border-radius: 3rpx; }

.nbc-doodle {
  position: absolute; z-index: 2; right: 16rpx; bottom: 44rpx; font-size: 34rpx; opacity: 0.45;
  transform: rotate(-8deg);
}
.nbc-mini .nbc-doodle { display: none; }
.nbc-type {
  position: absolute; z-index: 2; bottom: 10rpx; left: 0; right: 0; text-align: center;
  font-size: 20rpx; opacity: 0.75;
}
.nbc-mini .nbc-type { display: none; }

/* 挂饰 */
.nbc-charm {
  position: absolute; left: 2rpx; top: 26rpx; z-index: 3;
  display: flex; flex-direction: column; align-items: center;
}
.charm-chain {
  width: 2rpx; height: 44rpx; border-left: 3rpx dashed var(--primary, #9A6B45); opacity: 0.6;
}
.charm-char { font-size: 30rpx; margin-top: -6rpx; opacity: 0.85; }

/* 贴纸：让封面中间不空 */
.nbc-sticker {
  position: absolute; z-index: 1; right: 20rpx; top: 26rpx;
  font-size: 34rpx; opacity: 0.42; transform: rotate(12deg);
}

.nbc-name {
  margin-top: 10rpx; font-size: 25rpx; color: var(--ink, #6B4F3F);
  max-width: 100%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
}
.nbc-count { font-size: 19rpx; color: var(--muted, #D2BC96); margin-top: 2rpx; }
.nbc-mini .nbc-name, .nbc-mini .nbc-count { display: none; }
</style>
