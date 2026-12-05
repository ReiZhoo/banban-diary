<template>
  <view class="nbc" :class="'nbc-' + mode">
    <view class="nbc-stage">
      <view v-if="!artSrc" class="nbc-pages" :style="{ backgroundColor: c.page, borderColor: c.pageEdge }"></view>
      <view class="nbc-board" :class="['shape-' + shape, 'cover-' + variant, { 'has-art': !!artSrc }]" :style="{ backgroundColor: c.bg, borderColor: c.ink }">
        <image v-if="artSrc" class="nbc-art" :src="artSrc" mode="aspectFit"></image>
        <view v-if="artSrc && coverText" class="nbc-art-mark" :style="{ backgroundColor: c.label, color: c.labelInk, borderColor: c.ink }">{{ coverText }}</view>
        <view class="nbc-texture" :class="'tex-' + texture" :style="{ backgroundImage: texture === 'dots' ? dots : '' }"></view>

        <!-- 原木 / 水彩：沿用各类本子的装帧结构 -->
        <block v-if="variant === 'classic' || variant === 'watercolor'">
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
        </block>

        <!-- 糖纸：线圈贴纸本——猫头 + 波点胶带 + 旗形牌 + 星星 -->
        <block v-else-if="variant === 'sticker'">
          <view class="jv-rings" :style="{ color: c.ink }"><view class="ring" v-for="n in 6" :key="n"></view></view>
          <view class="jv-cat" v-if="mode === 'full'">
            <view class="jv-ear l"></view><view class="jv-ear r"></view><view class="jv-face"></view>
          </view>
          <view class="jv-tape"></view>
          <view class="jv-label flag"><text :style="{ color: c.ink }">{{ c.mark }}</text></view>
          <text class="jv-spark">✦</text>
          <text class="jv-type" :style="{ color: c.ink }">{{ typeText }}</text>
        </block>

        <!-- 手账：双线勾边 + 胶带 + 猫头 + 手册名牌 + 小花 -->
        <block v-else-if="variant === 'journal'">
          <view class="jv-outline" :style="{ borderColor: c.ink }"></view>
          <view class="jv-tape"></view>
          <view class="jv-cat" v-if="mode === 'full'">
            <view class="jv-ear l"></view><view class="jv-ear r"></view><view class="jv-face"></view>
          </view>
          <view class="jv-label flag"><text :style="{ color: c.ink }">{{ c.mark }}</text></view>
          <text class="jv-stamp" :style="{ color: c.ink }">手账</text>
          <text class="jv-spark flower">✿</text>
          <text class="jv-type" :style="{ color: c.ink }">{{ typeText }}</text>
        </block>
      </view>

      <view class="nbc-charm" v-if="!artSrc && c.charm && mode === 'full'">
        <view class="charm-chain" :style="{ borderColor: c.ink }"></view>
        <text class="charm-char" :style="{ color: c.ink }">{{ c.charm }}</text>
      </view>

      <text class="nbc-sticker" v-if="!artSrc && mode === 'full'" :style="{ color: c.ink }">{{ c.sticker }}</text>
    </view>

    <text class="nbc-name" v-if="showName">{{ displayTitle }}</text>
    <text class="nbc-count" v-if="showCount">{{ count }} 条</text>
  </view>
</template>

<script>
import { coverOfNotebook, normalizeCoverText } from '@/common/covers.js'
import { fullLabel } from '@/common/schema.js'
import { coverArt } from '@/common/ui-assets.js'
import { uiVariant } from '@/common/theme-ui.js'
import { coverArtOf } from '@/common/appearance.js'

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
    theme: { type: Object, default: function () { return null } },
    // 本子样式（a/b/c 三套贴纸插画）；不传则沿用 ui-assets 的可选图片皮肤
    coverStyleId: { type: String, default: '' }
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
    variant() { return uiVariant(this.theme && this.theme.id, 'cover') },
    // 可选图片皮肤：登记了图片就盖住 CSS 画的封面，封面字 / 类型字仍由代码绘制
    coverText() { return normalizeCoverText(this.nb && this.nb.coverText) },
    artSrc() {
      if (this.coverStyleId) return coverArtOf(this.coverStyleId, this.nb && this.nb.type)
      return coverArt(this.nb && this.nb.type)
    },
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

/* 图片皮肤层：有图时盖住 CSS 画的装帧/纹理，标签与文字留在上层 */
.nbc-art { position: absolute; left: 0; top: 0; width: 100%; height: 100%; z-index: 0; }
.has-art .nbc-texture,
.has-art .nbc-spiral,
.has-art .nbc-tabs,
.has-art .nbc-strap,
.has-art .nbc-clip,
.has-art .nbc-tape,
.has-art .nbc-doodle,
.has-art .nbc-sticker { display: none; }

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

/* ===== 组件变体：糖纸 / 手账（结构不同，不是只换颜色） ===== */
.cover-sticker .nbc-board {
  border-width: 5rpx;
  box-shadow: 0 0 0 6rpx var(--card-soft, #FFFEFB), 3rpx 6rpx 0 rgba(89, 72, 89, 0.10);
}
.jv-rings { position: absolute; left: -8rpx; top: 18rpx; display: flex; flex-direction: column; gap: 12rpx; z-index: 1; }
.jv-rings .ring {
  display: block; width: 12rpx; height: 14rpx; border: 2rpx solid currentColor;
  border-radius: 6rpx; background: var(--card-soft, #FFFEFB); opacity: 0.75;
}
.jv-cat { position: absolute; left: 10rpx; top: 12rpx; width: 42rpx; height: 34rpx; z-index: 2; }
.jv-ear { position: absolute; width: 15rpx; height: 15rpx; background: var(--card-soft, #FFFEFB);
  border: 1.5rpx solid var(--line, #6B5A5E); border-radius: 2rpx 8rpx 2rpx 8rpx; top: -4rpx; }
.jv-ear.l { left: 2rpx; transform: rotate(45deg); }
.jv-ear.r { right: 2rpx; transform: rotate(135deg); }
.jv-face { position: absolute; left: 0; right: 0; top: 5rpx; bottom: 0;
  background-color: var(--card-soft, #FFFEFB);
  background-image:
    radial-gradient(circle at 32% 44%, var(--line, #6B5A5E) 0 2rpx, transparent 3rpx),
    radial-gradient(circle at 68% 44%, var(--line, #6B5A5E) 0 2rpx, transparent 3rpx),
    radial-gradient(ellipse at 50% 66%, var(--accent, #8FB8D4) 0 3rpx, transparent 4rpx);
  border: 1.5rpx solid var(--line, #6B5A5E);
  border-radius: 48% 48% 44% 44% / 44% 44% 56% 56%;
}
.jv-tape { position: absolute; right: -10rpx; top: 16rpx; width: 66rpx; height: 20rpx;
  background-color: var(--tape, rgba(246,201,216,0.42));
  background-image: radial-gradient(rgba(255,255,255,0.7) 0 1rpx, transparent 1.5rpx);
  background-size: 10rpx 10rpx; transform: rotate(7deg); z-index: 3; }
.jv-label { position: absolute; left: 22rpx; top: 52rpx; min-width: 82rpx; height: 62rpx;
  display: flex; align-items: center; justify-content: center; font-size: 44rpx;
  background: var(--card-soft, #FFFEFB); border: 3rpx solid var(--line, #6B5A5E); z-index: 4; }
.jv-label.flag { clip-path: polygon(0 0,100% 0,88% 50%,100% 100%,0 100%); }
.jv-spark { position: absolute; right: 14rpx; bottom: 12rpx; font-size: 26rpx; color: var(--accent, #8FB8D4); opacity: 0.8; z-index: 2; }
.jv-spark.flower { color: var(--primary, #A54E70); }
.jv-type { position: absolute; left: 0; right: 0; bottom: 8rpx; text-align: center; font-size: 20rpx; opacity: 0.75; z-index: 2; }
.jv-stamp { position: absolute; left: 12rpx; bottom: 34rpx; font-size: 20rpx; opacity: 0.55;
  transform: rotate(-8deg); z-index: 2; }

/* 手账：错位双线勾边 + 手册名牌 */
.cover-journal .nbc-board {
  border-radius: 12rpx 30rpx 14rpx 28rpx / 28rpx 14rpx 30rpx 12rpx;
  box-shadow: 0 0 0 6rpx var(--card-soft, #FFFEFB), 4rpx 5rpx 0 0 var(--line, #6B5A5E),
    7rpx 12rpx 0 rgba(107, 90, 94, 0.10);
}
.jv-outline { position: absolute; left: 5rpx; right: -5rpx; top: 4rpx; bottom: -4rpx;
  border: 2rpx solid var(--line, #6B5A5E); border-radius: 10rpx 26rpx 12rpx 24rpx / 24rpx 12rpx 26rpx 10rpx;
  transform: rotate(0.6deg); opacity: 0.6; pointer-events: none; z-index: 1; }
.cover-journal .jv-tape { background-color: rgba(246, 201, 216, 0.42); border-top: 1rpx solid rgba(165,78,112,0.3); }
.cover-journal .jv-label { border-radius: 0; border-width: 3rpx; }
.cover-journal .jv-cat { left: 12rpx; top: 14rpx; }

.nbc-mini .jv-rings { top: 8rpx; gap: 4rpx; }
.nbc-mini .jv-rings .ring { width: 7rpx; height: 8rpx; border-width: 1rpx; }
.nbc-mini .jv-cat, .nbc-mini .jv-stamp, .nbc-mini .jv-spark, .nbc-mini .jv-type { display: none; }
.nbc-mini .jv-tape { width: 34rpx; height: 10rpx; right: -4rpx; top: 6rpx; }
.nbc-mini .jv-label { min-width: 44rpx; height: 32rpx; left: 12rpx; top: 26rpx; font-size: 26rpx; border-width: 2rpx; }
.nbc-mini .jv-outline { display: none; }

/* 图片封面：隐藏代码画的标签和类型字，只保留可选封面字小徽章 */
.has-art .nbc-label,
.has-art .nbc-type,
.has-art .nbc-charm { display: none; }
.nbc-art-mark {
  position: absolute; left: 12rpx; bottom: 12rpx; z-index: 4;
  min-width: 40rpx; height: 40rpx; line-height: 36rpx; padding: 0 8rpx;
  text-align: center; font-size: 22rpx; border: 2rpx solid; border-radius: 20rpx;
}

/* 贴纸封面：不要外框、不要内页叠边，插画直接浮在壁纸上 */
.nbc-board.has-art {
  border: 0 !important;
  background-color: transparent !important;
  box-shadow: none !important;
}
.nbc-board.has-art .nbc-art {
  filter: drop-shadow(0 8rpx 12rpx rgba(90, 60, 40, 0.16));
}
.nbc-board.has-art .nbc-art-mark {
  border: 0; background-color: var(--card, #FFF7DE);
  box-shadow: 0 3rpx 8rpx rgba(90, 60, 40, 0.14);
}

</style>
