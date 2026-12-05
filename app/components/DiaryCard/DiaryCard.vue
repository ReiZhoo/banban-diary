<template>
  <view class="paper-card card-diary" :class="{ 'card-diary-gap': !thumb }">
    <view v-if="!thumb" class="diary-tape" :class="'diary-tape-c' + tapeColor" :style="tapeBox">
      <view class="tape-piece" :class="'tape-' + tapeStyle">
        <view class="tape-wrinkle"></view>
        <view class="tape-gloss"></view>
      </view>
      <view v-if="tapeStyle === 'double'" class="tape-piece tape-second">
        <view class="tape-wrinkle"></view>
      </view>
    </view>
    <view class="diary-date">
      <text class="date-main">{{ shortDayText(d.date) }}</text>
      <text class="date-sub">{{ weekdayText(d.date) }}<text v-if="d.time"> · {{ d.time }}</text><text v-if="d.next_day" class="next-day-tag">第二天</text></text>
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
      return ['plain', 'dot', 'stripe', 'floral', 'double'][this.tapeSeed % 5]
    },
    tapeColor() { return this.tapeSeed % 6 },
    tapeBox() {
      const i = this.tapeSeed % 5
      const w = [166, 178, 158, 186, 170][i]
      const deg = [-3.2, -1.6, -2.8, -4.1, -2.2][i]
      const top = [-18, -22, -16, -20, -24][i]
      return {
        width: w + 'rpx',
        marginLeft: (-w / 2) + 'rpx',
        top: top + 'rpx',
        transform: 'rotate(' + deg + 'deg)'
      }
    }
  }
}
</script>

<style>
.card-diary { padding-top: 30rpx; }
.card-diary-gap { margin-top: 48rpx; }
.diary-date { display: flex; align-items: baseline; margin-bottom: 14rpx; }
.date-main { font-size: 38rpx; color: var(--primary, #9A6B45); }
.date-sub { margin-left: 14rpx; font-size: 24rpx; color: var(--muted, #D2BC96); }
.diary-doodle { position: absolute; right: 24rpx; bottom: 18rpx; color: var(--muted, #D2BC96); font-size: 34rpx; opacity: 0.6; }
/* 胶带：5 种样式轮流，颜色跟着马卡龙色轮换；撕边 + 褶皱 + 叠层 */
.diary-tape {
  position: absolute; top: -18rpx; left: 50%; margin-left: -86rpx;
  width: 172rpx; height: 48rpx; transform: rotate(-2.5deg);
  z-index: 3; pointer-events: none;
}
.tape-piece {
  position: absolute; left: 0; top: 0; width: 100%; height: 100%;
  background-color: var(--tc);
  opacity: 0.92;
  clip-path: polygon(
    0 10%, 4% 0, 96% 0, 100% 10%, 97% 26%, 100% 42%, 97% 58%,
    100% 74%, 97% 90%, 100% 100%, 4% 100%, 0 90%, 3% 74%,
    0 58%, 3% 42%, 0 26%
  );
  filter: drop-shadow(0 2rpx 3rpx rgba(90, 60, 40, 0.18));
}
.tape-wrinkle {
  position: absolute; left: 0; top: 0; right: 0; bottom: 0;
  background:
    linear-gradient(112deg, transparent 0 44%, rgba(255, 255, 255, 0.5) 46% 48%, rgba(120, 90, 70, 0.08) 49% 51%, transparent 52%),
    linear-gradient(78deg, transparent 0 70%, rgba(255, 255, 255, 0.35) 72% 74%, transparent 76%);
}
.tape-gloss {
  position: absolute; left: 0; top: 0; right: 0; bottom: 0;
  background: linear-gradient(105deg, rgba(255, 255, 255, 0.28) 0 12%, transparent 14% 86%, rgba(255, 255, 255, 0.18) 88% 100%);
}
.tape-second {
  left: 8%; top: 6%; width: 62%; height: 100%;
  transform: rotate(6deg);
  opacity: 0.72;
}
.diary-tape-c0 { --tc: #F6C9D2; }
.diary-tape-c1 { --tc: #C4DFCB; }
.diary-tape-c2 { --tc: #F5E6B8; }
.diary-tape-c3 { --tc: #DCC7E0; }
.diary-tape-c4 { --tc: #C2DAE9; }
.diary-tape-c5 { --tc: #EADFCB; }
.tape-dot {
  background-image: radial-gradient(circle, rgba(255, 255, 255, 0.75) 0 3rpx, transparent 3.5rpx);
  background-size: 16rpx 16rpx;
}
.tape-stripe {
  background-image: repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.5) 0 6rpx, transparent 6rpx 14rpx);
}
.tape-floral {
  background-image:
    radial-gradient(circle at 20% 35%, rgba(255, 255, 255, 0.85) 0 3rpx, transparent 3.5rpx),
    radial-gradient(circle at 45% 65%, rgba(255, 255, 255, 0.8) 0 3rpx, transparent 3.5rpx),
    radial-gradient(circle at 72% 30%, rgba(255, 255, 255, 0.85) 0 3rpx, transparent 3.5rpx),
    radial-gradient(circle at 88% 72%, rgba(255, 255, 255, 0.8) 0 2.6rpx, transparent 3rpx);
  background-size: 48rpx 44rpx;
}.next-day-tag { margin-left: 8rpx; padding: 0 10rpx; border-radius: 8rpx; background-color: var(--accent, #E09A66); color: #fff; font-size: 18rpx; }
</style>
