<template>
  <view class="fc">
    <view v-if="kind === 'text'" class="fc-text-wrap">
      <view v-if="suggestions.length" class="fc-suggest">
        <text class="fc-suggest-label">记录过的，点一下多选</text>
        <view class="fc-chips">
          <view
            class="fc-chip fc-chip-small"
            v-for="s in suggestions"
            :key="s"
            :class="{ on: pickedHas(s) }"
            @click="pickSuggestion(s)"
          >{{ s }}</view>
        </view>
      </view>
      <input
        class="fc-input"
        :value="draft"
        :placeholder="field.placeholder || ''"
        :maxlength="120"
        @input="onText"
      />
    </view>
    <view v-else-if="kind === 'checks'" class="fc-checks">
      <view class="fc-chips">
        <view
          class="fc-chip"
          v-for="o in checkValues"
          :key="o"
          :class="{ on: checkHas(o) }"
          @click="toggleCheck(o)"
        >
          <text class="fc-box">{{ checkHas(o) ? '☑' : '☐' }}</text>
          <text>{{ o }}</text>
          <text v-if="isCustomCheck(o)" class="fc-chip-x" @click.stop="removeCustomCheck(o)">✕</text>
        </view>
      </view>
      <view class="fc-check-add" v-if="field.allowCustom">
        <input
          class="fc-input fc-check-input"
          :value="customDraft"
          :placeholder="field.placeholder || '自己加一项'"
          :maxlength="24"
          @input="onCustomInput"
          @confirm="addCustom"
        />
        <view class="fc-add-btn" @click="addCustom">加入</view>
      </view>
    </view>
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
    <view v-else-if="kind === 'time'" class="fc-time">
      <picker mode="time" :value="value || '12:00'" @change="onTime">
        <view class="fc-time-box">{{ value || '选择时间' }}</view>
      </picker>
    </view>
    <view v-else-if="kind === 'select'" class="fc-select-box">
      <view class="fc-select-head">
        <view class="fc-chips">
          <text v-if="!field.options.length" class="fc-tags-empty">还没有标签，点「编辑」添加</text>
          <view
            class="fc-chip"
            v-for="o in field.options"
            :key="o"
            :class="{ on: value === o }"
            @click="toggleSelect(o)"
          >
            <text>{{ o }}</text>
            <text v-if="field.allowCustom && tagEditing" class="fc-chip-x" @click.stop="removeOption(o)">✕</text>
          </view>
        </view>
        <view v-if="field.allowCustom && tagEditing" class="fc-edit-btn reset" @click="$emit('custom-reset')">恢复预设</view>
        <view v-if="field.allowCustom" class="fc-edit-btn" @click="tagEditing = !tagEditing">
          {{ tagEditing ? '完成' : '编辑' }}
        </view>
      </view>
      <view class="fc-check-add" v-if="field.allowCustom && tagEditing">
        <input
          class="fc-input fc-check-input"
          :value="customDraft"
          placeholder="自定义标签"
          :maxlength="12"
          @input="onCustomInput"
          @confirm="emitCustomOption"
        />
        <view class="fc-add-btn" @click="emitCustomOption">加入</view>
      </view>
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
      <view class="fc-toggle" :class="{ on: !!value }" @click="emit(!value)">
        <view class="fc-knob"></view>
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
import { splitTokens, hasToken, toggleToken } from '@/common/suggest.js'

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
    value: { type: [String, Number, Array, Boolean], default: '' },
    // 文本字段的历史候选（奶茶名 / 店名），点一下多选拼接
    suggestions: { type: Array, default: function () { return [] } }
  },
  data() {
    return { draft: '', customDraft: '', tagEditing: false }
  },
  computed: {
    kind() { return this.field.kind },
    blocksValue() { return normalizeBlocks(this.value) },
    // 预置项 + 自己加的项，都显示成可勾选的格子
    checkValues() {
      const opts = this.field.options || []
      const list = Array.isArray(this.value) ? this.value : []
      const out = opts.slice()
      list.forEach(function (v) {
        if (opts.indexOf(v) < 0) out.push(v)
      })
      return out
    }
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
    onTime(e) { this.emit(e.detail.value) },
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
    },
    // ---- 文本历史复选：用「、」拼接，既能手输也能点选 ----
    tokens() {
      return splitTokens(this.value)
    },
    pickedHas(s) {
      return hasToken(this.value, s)
    },
    pickSuggestion(s) {
      const next = toggleToken(this.value, s)
      this.draft = next
      this.emit(next)
    },
    // ---- 健康事项勾选 ----
    checkHas(o) {
      return Array.isArray(this.value) && this.value.indexOf(o) >= 0
    },
    toggleCheck(o) {
      const list = Array.isArray(this.value) ? this.value.slice() : []
      const i = list.indexOf(o)
      if (i >= 0) list.splice(i, 1)
      else list.push(o)
      this.emit(list)
    },
    onCustomInput(e) { this.customDraft = e.detail.value },
    addCustom() {
      const text = String(this.customDraft || '').trim()
      if (!text) return
      const list = Array.isArray(this.value) ? this.value.slice() : []
      if (list.indexOf(text) < 0) list.push(text)
      this.customDraft = ''
      this.emit(list)
    },
    isCustomCheck(name) {
      return (this.field.options || []).indexOf(name) < 0
    },
    // 自定义标签：点 ✕ 从已选列表里移除，删除后不再出现
    removeCustomCheck(name) {
      const list = (Array.isArray(this.value) ? this.value : []).filter(function (v) { return v !== name })
      this.emit(list)
    },
    // 单选字段的自定义选项（如购物分类标签）
    isCustomOption(name) {
      return (this.field.customOptions || []).indexOf(name) >= 0
    },
    removeOption(name) {
      this.$emit('custom-remove', name)
    },
    emitCustomOption() {
      const text = String(this.customDraft || '').trim()
      if (!text) return
      this.customDraft = ''
      this.$emit('custom-add', text)
    }
  }
}
</script>

<style>
.fc { width: 100%; }
.fc-input {
  width: 100%; background-color: var(--card, #FFF7DE); border: 3rpx solid var(--muted, #D2BC96);
  border-radius: 20rpx 8rpx 18rpx 10rpx / 10rpx 18rpx 8rpx 20rpx;
  padding: 16rpx 20rpx; font-size: 30rpx; color: var(--ink, #6B4F3F); height: 88rpx;
}
.fc-num-row { display: flex; align-items: center; }
.money-sign { font-size: 30rpx; color: var(--primary, #9A6B45); margin-right: 8rpx; }
.fc-num { flex: 1; }
.fc-chips { display: flex; flex-wrap: wrap; }
.fc-time-box {
  display: inline-block; padding: 14rpx 26rpx; border: 2rpx dashed var(--line, #C9B79A);
  border-radius: 14rpx; font-size: 28rpx; color: var(--ink-strong, #4F3A2E);
}
.fc-chip {
  font-size: 25rpx; color: var(--primary, #9A6B45); border: 3rpx solid var(--muted, #D2BC96);
  border-radius: 20rpx 8rpx 18rpx 10rpx / 10rpx 18rpx 8rpx 20rpx;
  padding: 8rpx 22rpx; margin: 0 12rpx 12rpx 0;
}
.fc-chip.on { background-color: var(--primary, #9A6B45); color: var(--bg, #FDF9F0); border-color: var(--primary, #9A6B45); }
.fc-chip-x { margin-left: 8rpx; font-size: 20rpx; opacity: 0.85; }
.fc-select-head { display: flex; align-items: flex-start; }
.fc-select-head .fc-chips { flex: 1; min-width: 0; }
.fc-edit-btn.reset { color: var(--muted, #D2BC96); margin-right: 6rpx; }
.fc-tags-empty { font-size: 22rpx; color: var(--muted, #D2BC96); }
.fc-edit-btn { flex-shrink: 0; margin-left: 12rpx; padding: 4rpx 14rpx; font-size: 22rpx; color: var(--primary, #9A6B45); border-bottom: 2rpx dashed var(--muted, #D2BC96); }
.fc-bool { display: flex; align-items: center; }
.fc-toggle {
  position: relative; width: 92rpx; height: 50rpx; border-radius: 26rpx;
  border: 3rpx solid var(--line, #C9B79A); background-color: var(--bg-soft, #F3E8D2);
  transition: background-color 0.15s;
}
.fc-toggle.on { background-color: var(--green, #A5B494); border-color: var(--green, #8FA07F); }
.fc-knob {
  position: absolute; top: 4rpx; left: 4rpx; width: 36rpx; height: 36rpx;
  border-radius: 50%; background-color: var(--card-soft, #FFFDF4); border: 2rpx solid var(--line, #C9B79A);
  transition: left 0.15s;
}
.fc-toggle.on .fc-knob { left: 48rpx; border-color: var(--green, #8FA07F); }
.fc-bool-text { margin-left: 14rpx; font-size: 26rpx; color: var(--primary, #9A6B45); }
.fc-text-wrap { width: 100%; }
.fc-suggest {
  background-color: var(--bg-soft, #FBF4E4); border: 2rpx dashed var(--muted, #D2BC96); border-radius: 16rpx;
  padding: 10rpx 12rpx 2rpx; margin-bottom: 10rpx;
}
.fc-suggest-label { font-size: 20rpx; color: var(--ink-soft, #B79A72); display: block; margin-bottom: 6rpx; }
.fc-chip-small { font-size: 22rpx; padding: 4rpx 16rpx; margin: 0 10rpx 8rpx 0; }
.fc-checks { width: 100%; }
.fc-box { margin-right: 6rpx; font-size: 24rpx; }
.fc-check-add { display: flex; align-items: center; margin-top: 4rpx; }
.fc-check-input { flex: 1; }
.fc-add-btn {
  margin-left: 12rpx; padding: 0 24rpx; height: 88rpx; line-height: 82rpx;
  border: 3rpx solid var(--primary, #9A6B45); border-radius: 20rpx 8rpx 18rpx 10rpx;
  color: var(--primary, #9A6B45); font-size: 26rpx;
}
</style>
