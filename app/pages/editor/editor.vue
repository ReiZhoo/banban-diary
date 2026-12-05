<template>
  <view class="page-root">
    <view class="paper-lines"></view>
    <view class="wrap screen">
      <view class="ed-head">
        <text v-if="notebook" class="ed-sub">{{ notebook.title }}</text>
      </view>

      <view v-if="subtypes" class="sub-tabs">
        <view
          class="sub-tab"
          v-for="(s, key) in subtypes"
          :key="key"
          :class="{ on: subtype === key }"
          @click="switchSubtype(key)"
        >{{ s.label }}</view>
      </view>

      <view class="field" v-for="f in visibleFields" :key="f.key">
        <view class="field-label">
          <text>{{ f.label }}</text>
          <text v-if="f.required" class="req">*</text>
        </view>

        <view v-if="f.kind === 'items'" class="items-box">
          <view class="item-card" v-for="(it, idx) in form[f.key]" :key="idx">
            <view class="item-head">
              <text class="item-title">商品 {{ idx + 1 }}</text>
              <view class="item-del" @click="removeAt(f.key, idx)">✕</view>
            </view>
            <view class="sub-field" v-for="sf in f.itemFields" :key="sf.key">
              <text class="sub-label">{{ sf.label }}{{ sf.required ? ' *' : '' }}</text>
              <field-control
                :field="sf"
                :value="it[sf.key]"
                @input="setItem(f.key, idx, sf.key, $event)"
              ></field-control>
            </view>
          </view>
          <view class="btn-hand" @click="addItem(f.key)">＋ 加一行商品</view>
        </view>

        <view v-else-if="f.kind === 'places'" class="places-box">
          <view class="item-card" v-for="(p, idx) in form[f.key]" :key="idx">
            <view class="item-head">
              <text class="item-title">地点 {{ idx + 1 }}</text>
              <view class="item-del" @click="removeAt(f.key, idx)">✕</view>
            </view>
            <view class="sub-field" v-for="sf in f.placeFields" :key="sf.key">
              <text class="sub-label">{{ sf.label }}{{ sf.required ? ' *' : '' }}</text>
              <field-control
                :field="sf"
                :value="p[sf.key]"
                @input="setItem(f.key, idx, sf.key, $event)"
              ></field-control>
            </view>
          </view>
          <view class="btn-hand" @click="addItem(f.key)">＋ 加一个地点</view>
        </view>

        <field-control
          v-else
          :field="f"
          :value="form[f.key]"
          @input="setValue(f.key, $event)"
        ></field-control>
      </view>

      <view class="field" v-if="showOccurred">
        <view class="field-label"><text>记录时间</text></view>
        <date-time-field :value="occurredAt" @input="occurredAt = $event"></date-time-field>
      </view>

      <view class="save-row">
        <view class="btn-hand btn-hand-primary" @click="save">{{ isEdit ? '保存修改' : '保存' }}</view>
      </view>
    </view>
  </view>
</template>

<script>
import { ensureReady, saveState } from '@/common/store.js'
import {
  getType, typeLabel, defaultData, validateRecord, resolveOccurredAt, newItem
} from '@/common/schema.js'
import { composeISO, nowISO, todayStr, fmtTime } from '@/common/date.js'
import { newId, clone } from '@/common/util.js'

const OCCURRED_TYPES = ['drink', 'music', 'recipe', 'custom']

import FieldControl from '@/components/FieldControl/FieldControl.vue'
import DateTimeField from '@/components/DateTimeField/DateTimeField.vue'

export default {
  components: { FieldControl, DateTimeField },
  data() {
    return {
      notebookId: '',
      recordId: '',
      notebook: null,
      record: null,
      state: null,
      typeKey: 'custom',
      subtype: '',
      form: {},
      occurredAt: nowISO(),
      saving: false
    }
  },
  computed: {
    isEdit() { return !!this.recordId },
    typeName() { return typeLabel(this.typeKey) },
    typeDef() { return getType(this.typeKey) },
    subtypes() { return this.typeDef.subtypes || null },
    visibleFields() {
      const t = this.typeDef
      if (!t.subtypes) return t.fields
      const sub = t.subtypes[this.subtype] || t.subtypes[t.defaultSubtype]
      if (!sub) return t.fields
      return t.fields.filter(function (f) { return sub.fields.indexOf(f.key) >= 0 })
    },
    showOccurred() {
      return OCCURRED_TYPES.indexOf(this.typeKey) >= 0
    }
  },
  onLoad(query) {
    this.notebookId = (query && query.notebookId) || ''
    this.recordId = (query && query.recordId) || ''
    this.load(query || {})
  },
  methods: {
    load(query) {
      const self = this
      ensureReady().then(function (res) {
        if (!res || !res.ok) {
          uni.showToast({ title: '数据读取失败', icon: 'none' })
          return
        }
        self.state = res.state
        const nb = (res.state.notebooks || []).filter(function (n) { return n.id === self.notebookId })[0]
        if (!nb) {
          uni.showToast({ title: '本子不存在', icon: 'none' })
          return
        }
        self.notebook = nb
        self.typeKey = nb.type
        if (self.recordId) {
          const rec = (res.state.records || []).filter(function (r) { return r.id === self.recordId })[0]
          if (rec) {
            self.record = rec
            self.form = clone(rec.data || {})
            self.occurredAt = rec.occurredAt || rec.createdAt || nowISO()
            if (nb.type === 'pet') self.subtype = self.form.subtype || 'walk'
          }
          uni.setNavigationBarTitle({ title: '编辑' + typeLabel(nb.type) })
        } else {
          self.subtype = (query.subtype) || (nb.type === 'pet' ? 'walk' : '')
          self.form = defaultData(nb.type, self.subtype)
          self.applyDefaults(query)
          self.occurredAt = nowISO()
          uni.setNavigationBarTitle({ title: '新建' + typeLabel(nb.type) })
        }
      })
    },
    applyDefaults(query) {
      const f = this.form
      const key = this.typeKey
      if (key === 'diary') f.date = (query && query.date) || todayStr()
      if (key === 'shopping') f.purchased_at = nowISO()
      if (key === 'pet') {
        const base = (query && query.date) ? composeISO(query.date, fmtTime(new Date())) : nowISO()
        if (this.subtype === 'walk' || this.subtype === 'weight') f.date = base
        f.subtype = this.subtype || 'walk'
      }
      if (key === 'travel') f.places = []
      if (key === 'todo') f.done = false
    },
    setValue(key, v) {
      this.form[key] = v
    },
    setItem(fieldKey, idx, subKey, v) {
      const list = this.form[fieldKey]
      if (!list || !list[idx]) return
      list[idx][subKey] = v
      this.form[fieldKey] = list.slice()
    },
    addItem(fieldKey) {
      const item = newItem(this.typeKey, fieldKey)
      if (this.typeKey === 'travel') item.arrived_at = nowISO()
      this.form[fieldKey] = (this.form[fieldKey] || []).concat([item])
    },
    removeAt(fieldKey, idx) {
      const list = (this.form[fieldKey] || []).slice()
      list.splice(idx, 1)
      this.form[fieldKey] = list
    },
    switchSubtype(key) {
      if (this.isEdit) {
        const self = this
        uni.showModal({
          title: '切换打卡类型？',
          content: '切换后保存会按新类型校验，已填的字段会保留。',
          success(res) { if (res.confirm) self.applySubtype(key) }
        })
        return
      }
      this.applySubtype(key)
    },
    applySubtype(key) {
      this.subtype = key
      this.form.subtype = key
      if (key === 'walk' || key === 'weight') {
        if (!this.form.date) this.form.date = nowISO()
      }
    },
    save() {
      if (this.saving) return
      const key = this.typeKey
      if (key === 'pet') this.form.subtype = this.subtype
      const errors = validateRecord(key, this.form, this.subtype)
      if (errors.length) {
        uni.showToast({ title: errors[0].message, icon: 'none' })
        return
      }
      this.saving = true
      const self = this
      const st = this.state
      const now = nowISO()
      const occurred = this.showOccurred
        ? (this.occurredAt || now)
        : resolveOccurredAt(key, this.form, this.occurredAt || now)

      if (this.isEdit && this.record) {
        st.records.forEach(function (r) {
          if (r.id !== self.recordId) return
          r.data = self.form
          r.occurredAt = occurred
          r.updatedAt = now
        })
      } else {
        st.records.push({
          id: newId('rec'),
          notebookId: this.notebookId,
          createdAt: now,
          updatedAt: now,
          occurredAt: occurred,
          data: this.form
        })
      }
      saveState(st).then(function () {
        self.saving = false
        uni.showToast({ title: '已保存', icon: 'none' })
        setTimeout(function () { uni.navigateBack() }, 350)
      }).catch(function () {
        self.saving = false
        uni.showToast({ title: '保存失败', icon: 'none' })
      })
    }
  }
}
</script>

<style>
.wrap { padding: 20rpx 24rpx 60rpx; }
.ed-head { display: flex; align-items: baseline; margin-bottom: 14rpx; }
.ed-title { font-size: 36rpx; color: #6B4F3F; }
.ed-sub { margin-left: 14rpx; font-size: 22rpx; color: #D2BC96; }
.sub-tabs { display: flex; margin-bottom: 14rpx; }
.sub-tab {
  padding: 10rpx 26rpx; margin-right: 12rpx; font-size: 26rpx; color: #9A6B45;
  border: 3rpx solid #D2BC96; border-radius: 24rpx 10rpx 22rpx 12rpx / 12rpx 22rpx 10rpx 24rpx;
}
.sub-tab.on { background-color: #9A6B45; color: #FDF9F0; border-color: #9A6B45; }
.field { margin-bottom: 26rpx; }
.field-label { display: flex; align-items: center; font-size: 26rpx; color: #9A6B45; margin-bottom: 8rpx; }
.req { color: #C0654A; margin-left: 4rpx; }
.items-box, .places-box { background-color: #FBF4E4; border: 3rpx dashed #D2BC96; border-radius: 20rpx; padding: 14rpx; }
.item-card { background-color: #FFFDF4; border: 3rpx solid #EFE2CA; border-radius: 18rpx; padding: 14rpx; margin-bottom: 14rpx; }
.item-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8rpx; }
.item-title { font-size: 25rpx; color: #9A6B45; }
.item-del { color: #C0654A; font-size: 26rpx; padding: 0 8rpx; }
.sub-field { margin-bottom: 12rpx; }
.sub-label { font-size: 23rpx; color: #B79A72; display: block; margin-bottom: 6rpx; }
.save-row { margin-top: 30rpx; }
</style>
