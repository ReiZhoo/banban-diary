<template>
  <view class="card-drink" :style="{ backgroundColor: tone.bg, borderColor: tone.ink }">
    <view class="perf">
      <view class="perf-dot" v-for="n in 14" :key="'p' + n" :style="{ borderColor: tone.ink }"></view>
    </view>

    <view class="tag-inner">
      <view class="tag-head">
        <text class="brand" :style="{ color: tone.ink }">MILK TEA</text>
        <text class="no" :style="{ color: tone.ink }">#{{ no }}</text>
      </view>

      <view class="tag-name" :style="{ color: tone.text }">{{ d.name }}</view>

      <view class="tag-checks" v-if="checks.length">
        <view class="tag-check" v-for="(c, i) in checks" :key="i">
          <text class="box" :style="{ borderColor: tone.ink }">✓</text>
          <text class="check-text" :style="{ color: tone.text }">{{ c }}</text>
        </view>
      </view>

      <view class="tag-row" v-if="hasText(d.shop) || hasText(moneyText(d.price))">
        <text class="shop" v-if="hasText(d.shop)" :style="{ color: tone.text }">{{ d.shop }}</text>
        <text class="price" v-if="hasText(moneyText(d.price))" :style="{ color: tone.ink }">{{ moneyText(d.price) }}</text>
      </view>

      <view class="barcode" :style="{ backgroundImage: barPattern }"></view>

      <view class="tag-foot">
        <text class="date" :style="{ color: tone.ink }">{{ shortDayText(record.occurredAt) }}</text>
        <view class="qr">
          <view class="qr-cell" v-for="(on, i) in qrCells" :key="'q' + i" :class="{ on: on }" :style="{ backgroundColor: on ? tone.text : 'transparent' }"></view>
        </view>
      </view>

      <view class="tag-review" v-if="hasBlocks(d.review)">
        <block-view :value="d.review"></block-view>
      </view>
    </view>

    <view class="cut"></view>
  </view>
</template>

<script>
import cardMixin from '@/common/card-mixin.js'
import { tagToneOf, tagNoOf, hashOf } from '@/common/drinks.js'

import BlockView from '@/components/BlockView/BlockView.vue'

export default {
  components: { BlockView },
  name: 'DrinkTagCard',
  mixins: [cardMixin],
  computed: {
    tone() {
      return tagToneOf((this.record && this.record.id) || this.d.name || '')
    },
    no() {
      return tagNoOf((this.record && this.record.id) || this.d.name || '')
    },
    checks() {
      const out = []
      const sugar = this.mergedOption(this.d.sugar, this.d.sugar_extra)
      const ice = this.mergedOption(this.d.ice, this.d.ice_extra)
      if (sugar) out.push(sugar)
      if (ice) out.push(ice)
      return out
    },
    barPattern() {
      return 'repeating-linear-gradient(90deg, ' + this.tone.text + ' 0 2rpx, transparent 2rpx 6rpx, ' +
        this.tone.text + ' 6rpx 7rpx, transparent 7rpx 12rpx, ' + this.tone.text + ' 12rpx 15rpx, transparent 15rpx 20rpx)'
    },
    qrCells() {
      const h = hashOf((this.record && this.record.id) || this.d.name || 'x')
      const out = []
      for (let i = 0; i < 25; i++) out.push(((h >> (i % 20)) + i * 7) % 3 !== 0)
      return out
    }
  }
}
</script>

<style>
.card-drink {
  position: relative; margin: 20rpx 0; overflow: hidden;
  border: 3rpx solid var(--line, #C9B79A);
  border-radius: 10rpx 24rpx 12rpx 22rpx / 22rpx 12rpx 24rpx 10rpx;
  box-shadow: 2rpx 4rpx 0 rgba(154, 107, 69, 0.12);
  transform: rotate(-0.4deg);
  padding-bottom: 8rpx;
}
/* 顶部打孔边 */
.perf { display: flex; justify-content: space-between; padding: 6rpx 10rpx 0; }
.perf-dot {
  width: 12rpx; height: 12rpx; border-radius: 50%;
  border: 2rpx solid var(--ink-soft, #B79A72); opacity: 0.7;
}
.tag-inner { padding: 8rpx 20rpx 14rpx; }
.tag-head { display: flex; align-items: baseline; justify-content: space-between; }
.brand { font-size: 20rpx; letter-spacing: 3rpx; opacity: 0.85; }
.no { font-size: 30rpx; font-weight: bold; }
.tag-name { font-size: 38rpx; line-height: 1.2; margin-top: 4rpx; word-break: break-all; }
.tag-checks { display: flex; flex-wrap: wrap; margin-top: 8rpx; }
.tag-check { display: flex; align-items: center; margin: 0 12rpx 4rpx 0; }
.box {
  width: 24rpx; height: 24rpx; line-height: 22rpx; text-align: center;
  border: 2rpx solid var(--ink-soft, #B79A72); border-radius: 4rpx; font-size: 18rpx;
  margin-right: 6rpx; color: #7A5B47;
}
.check-text { font-size: 22rpx; }
.tag-row { display: flex; align-items: baseline; justify-content: space-between; margin-top: 8rpx; }
.shop { font-size: 23rpx; opacity: 0.85; flex: 1; }
.price { font-size: 28rpx; margin-left: 10rpx; }
.barcode { height: 26rpx; margin-top: 10rpx; opacity: 0.55; }
.tag-foot { display: flex; align-items: flex-end; justify-content: space-between; margin-top: 8rpx; }
.date { font-size: 19rpx; opacity: 0.8; }
.qr { display: flex; flex-wrap: wrap; width: 54rpx; }
.qr-cell { width: 9rpx; height: 9rpx; margin: 1rpx; }
.tag-review { margin-top: 10rpx; padding-top: 8rpx; border-top: 2rpx dashed rgba(154, 107, 69, 0.3); }
.tag-review .bv-line { font-size: 25rpx; color: #7A5B47; }
/* 撕口虚线 */
.cut { border-top: 2rpx dashed rgba(154, 107, 69, 0.35); margin: 0 14rpx; }
</style>
