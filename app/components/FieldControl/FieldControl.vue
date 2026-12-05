<template>
  <view class="fc">
    <input
      v-if="kind === 'text'"
      class="fc-input"
      :value="draft"
      :placeholder="field.placeholder || ''"
      :maxlength="120"
      @input="onText"
    />
    <block-editor
      v-else-if="kind === 'longtext'"
      :value="blocksValue"
      :placeholder="field.placeholder || ''"
      @input="onBlocks"
    ></block-editor>
    <view v-else-if="kind === 'number' || kind === 'money'" class="fc-num-row">
      <text v-if="kind === 'money'" class="money-sign">¥</text>
      <input
        class="fc-input fc-num"
        type="digit"
        :value="draft"
        :placeholder="field.placeholder || ''"
        @input="onNumber"
      />
    </view>
    <date-time-field
      v-else-if="kind === 'datetime'"
      :value="value || ''"
      :date-only="!!field.dateOnly"
      @input="emit"
    ></date-time-field>
    <view v-else-if="kind === 'select'" class="fc-chips">
      <view
        class="fc-chip"
        v-for="o in field.options"
        :key="o"
        :class="{ on: value === o }"
        @click="toggleSelect(o)"
      >{{ o }}</view>
    </view>
    <view v-else-if="kind === 'multi'" class="fc-chips">
      <view
        class="fc-chip"
        v-for="o in field.options"
        :key="o"
        :class="{ on: multiHas(o) }"
        @click="toggleMulti(o)"
      >{{ o }}</view>
    </view>
    <rating-stars
      v-else-if="kind === 'rating'"
      :value="Number(value) || 0"
      @input="emit"
    ></rating-stars>
    <image-field
      v-else-if="kind === 'image'"
      :value="value || ''"
      @input="emit"
    ></image-field>
    <image-field
      v-else-if="kind === 'images'"
      :value="value || []"
      multiple
      @input="emit"
    ></image-field>
    <view v-else-if="kind === 'bool'" class="fc-bool">
      <view class="fc-switch">
        <switch :checked="!!value" color="#9A6B45" @change="onBool" />
      </view>
      <text class="fc-bool-text">{{ value ? '是' : '否' }}</text>
    </view>
    <pair-editor
      v-else-if="kind === 'pairs'"
      :value="value || []"
      @input="emit"
    ></pair-editor>
  </view>
</template>

<script>
import { normalizeBlocks } from '@/common/blocks.js'

import BlockEditor from '@/components/BlockEditor/BlockEditor.vue'
import DateTimeField from '@/components/DateTimeField/DateTimeField.vue'
import RatingStars from '@/components/RatingStars/RatingStars.vue'
import ImageField from '@/components/ImageField/ImageField.vue'
import PairEditor from '@/components/PairEditor/PairEditor.vue'

export default {
  components: { BlockEditor, DateTimeField, RatingStars, ImageField, PairEditor },
  name: 'FieldControl',
  props: {
    field: { type: Object, default: function () { return {} } },
    value: { type: [String, Number, Array, Boolean], default: '' }
  },
  data() {
    return { draft: '' }
  },
  computed: {
    kind() { return this.field.kind },
    blocksValue() { return normalizeBlocks(this.value) }
  },
  watch: {
    value: {
      immediate: true,
      handler(v) {
        if (this.kind === 'text' || this.kind === 'number' || this.kind === 'money') {
          this.draft = (v === null || v === undefined) ? '' : String(v)
        }
      }
    }
  },
  methods: {
    emit(v) { this.$emit('input', v) },
    // App 端的 input 是原生组件，只靠 :value 回写偶尔会吞字；
    // 这里先写本地 draft，再把值抛给父组件，输入不会被打断。
    onText(e) {
      this.draft = e.detail.value
      this.emit(this.draft)
    },
    onBlocks(v) { this.emit(v) },
    onNumber(e) {
      this.draft = e.detail.value
      this.emit(e.detail.value === '' ? null : Number(e.detail.value))
    },
    onBool(e) { this.emit(!!e.detail.value) },
    toggleSelect(o) {
      this.emit(this.value === o ? '' : o)
    },
    multiHas(o) {
      return Array.isArray(this.value) && this.value.indexOf(o) >= 0
    },
    toggleMulti(o) {
      const list = Array.isArray(this.value) ? this.value.slice() : []
      const i = list.indexOf(o)
      if (i >= 0) list.splice(i, 1)
      else list.push(o)
      this.emit(list)
    }
  }
}
</script>

<style>
.fc { width: 100%; }
.fc-input {
  width: 100%; background-color: #FFF7DE; border: 3rpx solid #D2BC96;
  border-radius: 20rpx 8rpx 18rpx 10rpx / 10rpx 18rpx 8rpx 20rpx;
  padding: 16rpx 20rpx; font-size: 30rpx; color: #6B4F3F; height: 88rpx;
}
.fc-num-row { display: flex; align-items: center; }
.money-sign { font-size: 30rpx; color: #9A6B45; margin-right: 8rpx; }
.fc-num { flex: 1; }
.fc-chips { display: flex; flex-wrap: wrap; }
.fc-chip {
  font-size: 25rpx; color: #9A6B45; border: 3rpx solid #D2BC96;
  border-radius: 20rpx 8rpx 18rpx 10rpx / 10rpx 18rpx 8rpx 20rpx;
  padding: 8rpx 22rpx; margin: 0 12rpx 12rpx 0;
}
.fc-chip.on { background-color: #9A6B45; color: #FDF9F0; border-color: #9A6B45; }
.fc-bool { display: flex; align-items: center; }
.fc-switch { transform: scale(0.78); transform-origin: left center; width: 84rpx; height: 44rpx; }
.fc-bool-text { margin-left: 6rpx; font-size: 26rpx; color: #9A6B45; }
</style>
