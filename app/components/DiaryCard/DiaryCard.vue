<template>
  <view class="paper-card card-diary">
    <view class="diary-tape" :class="['diary-tape-' + tapeStyle, 'diary-tape-c' + tapeColor]"></view>
    <view class="diary-date">
      <text class="date-main">{{ shortDayText(d.date) }}</text>
      <text class="date-sub">{{ weekdayText(d.date) }}</text>
    </view>
    <block-view v-if="hasBlocks(d.content)" :value="d.content"></block-view>
    <view class="diary-doodle" v-if="!thumb">✿</view>
  </view>
</template>

<script>
import cardMixin from '@/common/card-mixin.js'

import BlockView from '@/components/BlockView/BlockView.vue'

export default {
  components: { BlockView },
  name: 'DiaryCard',
  mixins: [cardMixin],
  props: {
    tapeIndex: { type: Number, default: -1 }
  },
  computed: {
    tapeSeed() {
      if (this.tapeIndex >= 0) return this.tapeIndex
      const id = (this.record && this.record.id) || ''
      let h = 0
      for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 997
      return h
    },
    tapeStyle() {
      return ['solid', 'semi', 'tri', 'dot', 'stripe'][this.tapeSeed % 5]
    },
    tapeColor() { return this.tapeSeed % 6 }
  }
}
</script>

<style>
.card-diary { padding-top: 30rpx; }
.diary-date { display: flex; align-items: baseline; margin-bottom: 14rpx; }
.date-main { font-size: 38rpx; color: var(--primary, #9A6B45); }
.date-sub { margin-left: 14rpx; font-size: 24rpx; color: var(--muted, #D2BC96); }
.diary-doodle { position: absolute; right: 24rpx; bottom: 18rpx; color: var(--muted, #D2BC96); font-size: 34rpx; opacity: 0.6; }
/* 胶带：5 种样式轮流，颜色跟着马卡龙色轮换 */
.diary-tape {
  position: absolute; top: -14rpx; left: 50%; margin-left: -72rpx;
  width: 144rpx; height: 38rpx; transform: rotate(-3deg);
  border-radius: 2rpx; z-index: 3;
  box-shadow: 0 2rpx 6rpx rgba(90, 60, 40, 0.12);
  pointer-events: none;
}
.diary-tape-c0 { --tc: #F6C9D2; }
.diary-tape-c1 { --tc: #C4DFCB; }
.diary-tape-c2 { --tc: #F5E6B8; }
.diary-tape-c3 { --tc: #DCC7E0; }
.diary-tape-c4 { --tc: #C2DAE9; }
.diary-tape-c5 { --tc: #EADFCB; }
.diary-tape-solid { background-color: var(--tc); }
.diary-tape-semi { background-color: var(--tc); opacity: 0.5; }
.diary-tape-tri {
  background: linear-gradient(90deg, var(--tc) 0 33%, rgba(255, 255, 255, 0.45) 33% 66%, var(--tc) 66% 100%);
}
.diary-tape-dot {
  background-color: var(--tc);
  background-image: radial-gradient(circle, rgba(255, 255, 255, 0.6) 0 3rpx, transparent 3.5rpx);
  background-size: 18rpx 18rpx;
}
.diary-tape-stripe {
  background: repeating-linear-gradient(45deg, var(--tc) 0 8rpx, rgba(255, 255, 255, 0.4) 8rpx 16rpx);
}
</style>
