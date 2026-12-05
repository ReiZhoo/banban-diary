<template>
  <view class="pair-editor">
    <view class="pair" v-for="(p, i) in rows" :key="i">
      <view class="pair-row">
        <input class="pair-label" :value="p.label" placeholder="类别（如 酒店）" @input="onLabel(i, $event)" />
        <view class="pair-del" @click="removeAt(i)">✕</view>
      </view>
      <textarea class="pair-text" :value="p.text" placeholder="评价文字" auto-height @input="onText(i, $event)"></textarea>
    </view>
    <view class="btn-hand mini" @click="add">＋ 加一条评价</view>
  </view>
</template>

<script>
export default {
  name: 'PairEditor',
  props: {
    value: { type: Array, default: function () { return [] } }
  },
  computed: {
    rows() {
      return Array.isArray(this.value) ? this.value : []
    }
  },
  methods: {
    emit(list) {
      this.$emit('input', list)
    },
    onLabel(i, e) {
      const list = this.rows.slice()
      list[i] = { label: e.detail.value, text: list[i].text || '' }
      this.emit(list)
    },
    onText(i, e) {
      const list = this.rows.slice()
      list[i] = { label: list[i].label || '', text: e.detail.value }
      this.emit(list)
    },
    add() {
      this.emit(this.rows.concat([{ label: '', text: '' }]))
    },
    removeAt(i) {
      const list = this.rows.slice()
      list.splice(i, 1)
      this.emit(list)
    }
  }
}
</script>

<style>
.pair-editor { background-color: var(--card-soft, #FFFDF4); border: 3rpx solid var(--line-soft, #EFE2CA); border-radius: 20rpx; padding: 14rpx; }
.pair { border-bottom: 2rpx dashed var(--line-soft, #EFE2CA); padding-bottom: 10rpx; margin-bottom: 10rpx; }
.pair-row { display: flex; align-items: center; }
.pair-label { flex: 1; font-size: 26rpx; color: var(--ink, #6B4F3F); background-color: var(--card, #FFF7DE); border-radius: 12rpx; padding: 8rpx 14rpx; }
.pair-del { width: 48rpx; text-align: center; color: var(--danger, #C0654A); font-size: 26rpx; }
.pair-text { width: 100%; font-size: 26rpx; color: var(--ink, #6B4F3F); margin-top: 8rpx; min-height: 70rpx; }
.mini { font-size: 23rpx; padding: 8rpx 20rpx; }
</style>
