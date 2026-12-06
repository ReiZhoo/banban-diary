<template>
  <view class="page-root" :class="styleClass" :style="themeStyle">
    <ui-art group="pages" name="editor"></ui-art>
    <view class="paper-lines" :style="wallpaperStyle"></view>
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
          <text v-if="requiredOf(f)" class="req">*</text>
        </view>

        <view v-if="f.kind === 'items'" class="items-box">
          <view v-if="!(form[f.key] && form[f.key].length)" class="items-empty">
            <view class="btn-hand" @click="addItem(f.key)">＋ 加一件商品</view>
            <text class="muted scroll-hint">一件商品一张卡，可以左右滑</text>
          </view>
          <scroll-view v-else class="items-scroll" scroll-x="true" :show-scrollbar="false">
            <view class="item-card item-card-h" v-for="(it, idx) in form[f.key]" :key="idx">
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
            <view class="item-add-h" @click="addItem(f.key)">
              <text class="item-add-plus">＋</text>
              <text class="item-add-text">加商品</text>
            </view>
          </scroll-view>
          <view class="scroll-hint muted" v-if="form[f.key] && form[f.key].length">横向滑动查看、编辑每件商品</view>
        </view>

        <view v-else-if="f.kind === 'places'" class="places-box">
          <view class="place-grid">
            <view
              class="pg-cell"
              v-for="n in 49"
              :key="'pg' + n"
              :class="{ filled: placeSlotFilled(f.key, n - 1) }"
              @click="addPlaceAt(f.key, n - 1)"
            >
              <text class="pg-num">{{ n }}</text>
              <text class="pg-name" v-if="placeSlotFilled(f.key, n - 1)">{{ placeSlotName(f.key, n - 1) }}</text>
              <text class="pg-plus" v-else>＋</text>
            </view>
          </view>
          <view class="muted info">点 7×7 方格里的任意一格，把地点放到对应顺序；保存后只显示地点和虚线路径</view>
          <scroll-view class="places-scroll" scroll-x="true" :show-scrollbar="false">
            <view class="item-card place-card" v-for="(p, idx) in form[f.key]" :key="idx">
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
          </scroll-view>
          <view class="scroll-hint muted" v-if="form[f.key] && form[f.key].length">横向滑动查看、编辑每个地点</view>
        </view>

        <view v-else-if="f.kind === 'time'" class="time-field">
          <picker mode="time" :value="form[f.key] || '12:00'" @change="setValue(f.key, $event.detail.value)">
            <view class="time-pick">{{ form[f.key] || '选择时间' }}</view>
          </picker>
          <view class="nextday-btn" :class="{ on: form.next_day }" @click="form.next_day = !form.next_day">第二天</view>
        </view>

        <field-control
          v-else
          :field="f"
          :value="form[f.key]"
          :suggestions="suggestionsFor(f)"
          @input="setValue(f.key, $event)"
          @custom-add="onCustomOption(f, $event)"
          @custom-remove="removeCustomOption(f, $event)"
          @custom-reset="resetCategories(f)"
        ></field-control>
      </view>

      <view class="field" v-if="showOccurred">
        <view class="field-label"><text>记录时间</text></view>
        <date-time-field :value="occurredAt" @input="occurredAt = $event"></date-time-field>
      </view>

      <view class="save-bar">
        <view class="btn-hand btn-hand-primary save-btn" @click="save">{{ isEdit ? '保存修改' : '保存' }}</view>
      </view>

      <app-ui ref="ui"></app-ui>
    </view>
  </view>
</template>

<script>
import { ensureReady, saveState } from '@/common/store.js'
import {
  getType, typeLabel, defaultData, validateRecord, resolveOccurredAt, newItem, CATEGORY_OPTIONS
} from '@/common/schema.js'
import { composeISO, nowISO, todayStr, fmtTime } from '@/common/date.js'
import { newId, clone } from '@/common/util.js'
import { drinkSuggestions } from '@/common/drinks.js'
import uiMixin from '@/common/ui-mixin.js'

const OCCURRED_TYPES = ['drink', 'recipe', 'custom']

import FieldControl from '@/components/FieldControl/FieldControl.vue'
import DateTimeField from '@/components/DateTimeField/DateTimeField.vue'
import AppUI from '@/components/AppUI/AppUI.vue'

import UiArt from '@/components/UiArt/UiArt.vue'

export default {
  components: { FieldControl, DateTimeField, UiArt, 'app-ui': AppUI },
  mixins: [uiMixin],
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
      saving: false,
      customCategories: [],
      hiddenCategories: []
    }
  },
  computed: {
    isEdit() { return !!this.recordId },
    typeName() { return typeLabel(this.typeKey) },
    typeDef() { return getType(this.typeKey) },
    subtypes() { return this.typeDef.subtypes || null },
    visibleFields() {
      const t = this.typeDef
      const self = this
      let fields = t.fields
      if (t.subtypes) {
        const subKey = t.subtypes[this.subtype] ? this.subtype : t.defaultSubtype
        const sub = t.subtypes[subKey]
        if (sub) {
          fields = t.fields.filter(function (f) { return sub.fields.indexOf(f.key) >= 0 })
        }
      }
      return fields.map(function (f) {
        // 购物的分类标签：内置选项 + 自定义选项（保存在 notebook.meta.categories）
        if (self.typeKey === 'shopping' && f.key === 'category') {
          const custom = self.customCategories || []
          const hidden = self.hiddenCategories || []
          return Object.assign({}, f, {
            options: (f.options || []).filter(function (o) { return hidden.indexOf(o) < 0 }).concat(custom),
            customOptions: custom
          })
        }
        if (f.optionsBySubtype && t.subtypes) {
          const subKey = t.subtypes[self.subtype] ? self.subtype : t.defaultSubtype
          if (f.optionsBySubtype[subKey]) {
            return Object.assign({}, f, { options: f.optionsBySubtype[subKey] })
          }
        }
        return f
      })
    },
    showOccurred() {
      if (OCCURRED_TYPES.indexOf(this.typeKey) >= 0) return true
      return this.typeKey === 'review' && this.subtype === 'music'
    },
    // 奶茶名 / 店名的历史候选
    shoppingShops() {
      const st = this.state
      if (!st || this.typeKey !== 'shopping') return []
      const nbMap = {}
      ;(st.notebooks || []).forEach(function (nb) { nbMap[nb.id] = nb })
      const out = []
      ;(st.records || []).forEach(function (r) {
        const nb = nbMap[r.notebookId]
        if (!nb || nb.type !== 'shopping') return
        const shop = r.data && r.data.shop ? String(r.data.shop).trim() : ''
        if (shop && out.indexOf(shop) < 0) out.push(shop)
      })
      return out
    },
    drinkHistory() {
      const st = this.state
      if (!st || this.typeKey !== 'drink') return { names: [], shops: [] }
      const nbMap = {}
      ;(st.notebooks || []).forEach(function (nb) { nbMap[nb.id] = nb })
      const list = (st.records || []).filter(function (r) {
        const nb = nbMap[r.notebookId]
        return nb && nb.type === 'drink'
      })
      return drinkSuggestions(list)
    }
  },
  onShow() {
    this.syncTheme()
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
          self.uiToast('数据读取失败')
          return
        }
        self.state = res.state
        const nb = (res.state.notebooks || []).filter(function (n) { return n.id === self.notebookId })[0]
        if (!nb) {
          self.uiToast('本子不存在')
          return
        }
        self.notebook = nb
        self.typeKey = nb.type
        self.customCategories = (nb.meta && Array.isArray(nb.meta.categories)) ? nb.meta.categories.slice() : []
        self.hiddenCategories = (nb.meta && Array.isArray(nb.meta.hiddenCategories)) ? nb.meta.hiddenCategories.slice() : []
        if (self.recordId) {
          const rec = (res.state.records || []).filter(function (r) { return r.id === self.recordId })[0]
          if (rec) {
            self.record = rec
            self.form = clone(rec.data || {})
            self.occurredAt = rec.occurredAt || rec.createdAt || nowISO()
            if (nb.type === 'pet') self.subtype = self.form.subtype || 'walk'
            if (nb.type === 'review') self.subtype = self.form.subtype || nb.kind || 'film'
          }
          uni.setNavigationBarTitle({ title: '编辑' + typeLabel(nb.type) })
        } else {
          if (nb.type === 'pet') self.subtype = (query.subtype) || 'walk'
          else if (nb.type === 'review') self.subtype = (query.subtype) || nb.kind || 'film'
          else self.subtype = ''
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
      if (key === 'diary') {
        f.date = (query && query.date) || todayStr()
        if (f.next_day === undefined) f.next_day = false
      }
      if (key === 'shopping') f.purchased_at = nowISO()
      if (key === 'pet') {
        const base = (query && query.date) ? composeISO(query.date, fmtTime(new Date())) : nowISO()
        if (this.subtype === 'walk' || this.subtype === 'weight') f.date = base
        f.subtype = this.subtype || 'walk'
      }
      if (key === 'review') {
        f.subtype = this.subtype || 'film'
        if (this.subtype === 'film' && !f.watched_at) f.watched_at = nowISO()
        if (this.subtype === 'book' && !f.read_at) f.read_at = nowISO()
      }
      if (key === 'travel') f.places = []
      if (key === 'todo') f.done = false
    },
    suggestionsFor(field) {
      if (!field || !field.suggest) return []
      if (field.suggest === 'shopNames') return this.shoppingShops
      if (field.suggest !== 'drinkNames' && field.suggest !== 'drinkShops') return []
      const h = this.drinkHistory
      return field.suggest === 'drinkNames' ? h.names : h.shops
    },
    // 必填标记：宠物/感想的小分类会用自己的 required 列表覆盖字段本身
    requiredOf(f) {
      const t = this.typeDef
      if (t.subtypes) {
        const subKey = t.subtypes[this.subtype] ? this.subtype : t.defaultSubtype
        const sub = t.subtypes[subKey]
        if (sub && sub.required) return sub.required.indexOf(f.key) >= 0
      }
      return !!f.required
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
    // 购物分类标签：自定义项保存在本子 meta，增删后立即落盘
    onCustomOption(field, text) {
      const value = String(text || '').trim()
      if (!value) return
      if (this.customCategories.indexOf(value) < 0) this.customCategories.push(value)
      this.setValue(field.key, value)
      this.persistCategories()
    },
    removeCustomOption(field, text) {
      if (CATEGORY_OPTIONS.indexOf(text) >= 0) {
        if (this.hiddenCategories.indexOf(text) < 0) this.hiddenCategories.push(text)
      } else {
        this.customCategories = this.customCategories.filter(function (v) { return v !== text })
      }
      if (this.form[field.key] === text) this.setValue(field.key, '')
      this.persistCategories()
    },
    resetCategories(field) {
      this.hiddenCategories = []
      this.persistCategories()
    },
    persistCategories() {
      const nb = this.notebook
      if (!nb) return
      if (!nb.meta) nb.meta = {}
      nb.meta.categories = this.customCategories.slice()
      nb.meta.hiddenCategories = this.hiddenCategories.slice()
      if (this.state) saveState(this.state)
    },
    addItem(fieldKey) {
      const item = newItem(this.typeKey, fieldKey)
      if (this.typeKey === 'travel') item.arrived_at = nowISO()
      this.form[fieldKey] = (this.form[fieldKey] || []).concat([item])
    },
    placeAtCell(fieldKey, idx) {
      const list = this.form[fieldKey] || []
      for (let i = 0; i < list.length; i++) {
        const g = list[i].grid === undefined || list[i].grid === null ? i : Number(list[i].grid)
        if (g === idx) return list[i]
      }
      return null
    },
    placeSlotFilled(fieldKey, idx) { return !!this.placeAtCell(fieldKey, idx) },
    placeSlotName(fieldKey, idx) {
      const p = this.placeAtCell(fieldKey, idx)
      if (!p) return ""
      return p.place || ("地点 " + (idx + 1))
    },
    addPlaceAt(fieldKey, idx) {
      if (this.placeAtCell(fieldKey, idx)) return
      const item = newItem(this.typeKey, fieldKey)
      item.arrived_at = nowISO()
      item.grid = idx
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
        this.uiConfirm({
          title: '切换小分类？',
          content: '切换后保存会按新类型校验，已填的字段会保留。',
          confirmText: '切换'
        }).then(function (ok) {
          if (ok) self.applySubtype(key)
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
      if (key === 'film' && !this.form.watched_at) this.form.watched_at = nowISO()
      if (key === 'book' && !this.form.read_at) this.form.read_at = nowISO()
    },
    save() {
      if (this.saving) return
      const key = this.typeKey
      if (key === 'pet' || key === 'review') this.form.subtype = this.subtype
      const errors = validateRecord(key, this.form, this.subtype)
      if (errors.length) {
        this.uiToast(errors[0].message)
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
        self.uiToast('已保存')
        setTimeout(function () { uni.navigateBack() }, 350)
      }).catch(function () {
        self.saving = false
        self.uiToast('保存失败')
      })
    }
  }
}
</script>

<style>
.wrap { padding: 20rpx 24rpx 60rpx; }
.ed-head { display: flex; align-items: center; margin-bottom: 14rpx; }
.ed-icon { margin-right: 10rpx; }
.field-icon { margin-right: 8rpx; }
.items-empty-icon { display: block; margin: 0 auto 10rpx; }
.ed-title { font-size: 36rpx; color: var(--ink, #6B4F3F); }
.ed-sub { margin-left: 14rpx; font-size: 22rpx; color: var(--muted, #D2BC96); }
.sub-tabs { display: flex; margin-bottom: 14rpx; }
.sub-tab {
  padding: 10rpx 26rpx; margin-right: 12rpx; font-size: 26rpx; color: var(--primary, #9A6B45);
  border: 3rpx solid var(--muted, #D2BC96); border-radius: 24rpx 10rpx 22rpx 12rpx / 12rpx 22rpx 10rpx 24rpx;
}
.sub-tab.on { background-color: var(--primary, #9A6B45); color: var(--bg, #FDF9F0); border-color: var(--primary, #9A6B45); }
.field { margin-bottom: 26rpx; }
.field-label { display: flex; align-items: center; font-size: 26rpx; color: var(--primary, #9A6B45); margin-bottom: 8rpx; }
.req { color: var(--danger, #C0654A); margin-left: 4rpx; }
.place-grid { display: flex; flex-wrap: wrap; margin: 8rpx 0 10rpx; }
.pg-cell {
  width: 13.2%; margin: 0 1.26% 10rpx 0; height: 78rpx;
  border: 3rpx dashed var(--muted, #D2BC96); border-radius: 14rpx;
  background-color: var(--card-soft, #FFFDF4);
  display: flex; flex-direction: column; align-items: center; justify-content: center;
}
.pg-cell:nth-child(7n) { margin-right: 0; }
.pg-cell.filled { border-style: solid; border-color: var(--primary, #8F5F3B); }
.pg-num { font-size: 17rpx; color: var(--muted, #D2BC96); }
.pg-name { font-size: 18rpx; color: var(--ink, #6B4F3F); margin-top: 6rpx; max-width: 88%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.pg-plus { font-size: 24rpx; color: var(--primary, #8F5F3B); line-height: 1.2; }
.places-scroll { white-space: nowrap; }
.place-card { display: inline-block; width: 540rpx; margin-right: 14rpx; margin-bottom: 0; vertical-align: top; white-space: normal; }
.place-add { display: inline-block; width: 210rpx; height: 210rpx; padding-top: 56rpx; vertical-align: top; text-align: center; border: 3rpx dashed var(--muted, #D2BC96); border-radius: 18rpx; background-color: var(--card-soft, #FFFDF4); color: var(--primary, #8F5F3B); white-space: normal; }
.place-add-plus { font-size: 44rpx; }
.place-add-text { display: block; font-size: 22rpx; margin-top: 6rpx; }
.items-box, .places-box { background-color: var(--bg-soft, #FBF4E4); border: 3rpx dashed var(--muted, #D2BC96); border-radius: 20rpx; padding: 14rpx; }
.item-card { background-color: var(--card-soft, #FFFDF4); border: 3rpx solid var(--line-soft, #EFE2CA); border-radius: 18rpx; padding: 14rpx; margin-bottom: 14rpx; }
.item-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8rpx; }
.item-title { font-size: 25rpx; color: var(--primary, #9A6B45); }
.item-del { color: var(--danger, #C0654A); font-size: 26rpx; padding: 0 8rpx; }
.sub-field { margin-bottom: 12rpx; }
.sub-label { font-size: 23rpx; color: var(--ink-soft, #B79A72); display: block; margin-bottom: 6rpx; }

/* 商品行横向滑动：一屏一张，右侧永远留一张「加商品」卡 */
.items-scroll { width: 100%; white-space: nowrap; }
.item-card-h {
  display: inline-block; white-space: normal; vertical-align: top;
  width: 540rpx; margin-bottom: 6rpx; margin-right: 16rpx;
}
.item-add-h {
  display: inline-block; vertical-align: top; width: 170rpx; min-height: 560rpx;
  border: 3rpx dashed var(--muted, #D2BC96); border-radius: 18rpx; background-color: var(--card-soft, #FFF9EC);
  color: var(--ink-soft, #B79A72); text-align: center; padding-top: 200rpx;
}
.item-add-plus { display: block; font-size: 52rpx; line-height: 1; }
.item-add-text { display: block; font-size: 22rpx; margin-top: 10rpx; }
.items-empty { padding: 10rpx 0 4rpx; }
.scroll-hint { font-size: 20rpx; text-align: center; margin-top: 8rpx; display: block; }

/* 保存按钮固定在底部，滚动列表时不跟着跑 */
.save-bar {
  position: fixed; left: 0; right: 0; bottom: 0; z-index: 50;
  padding: 14rpx 24rpx calc(14rpx + env(safe-area-inset-bottom));
  background-color: rgba(253, 249, 240, 0.96);
  border-top: 2rpx dashed var(--line-soft, #E6D6BA);
}
.save-btn { font-size: 32rpx; padding: 22rpx 0; }
.wrap { padding-bottom: calc(180rpx + env(safe-area-inset-bottom)); }
.time-field { padding: 4rpx 0; display: flex; align-items: center; }
.nextday-btn {
  margin-left: 16rpx; padding: 10rpx 20rpx; border: 2rpx dashed var(--line, #C9B79A);
  border-radius: 14rpx; font-size: 24rpx; color: var(--ink-soft, #9A7B5E);
}
.nextday-btn.on { background-color: var(--accent, #E09A66); color: #fff; border-color: var(--accent, #E09A66); }
.time-pick {
  display: inline-block; padding: 14rpx 26rpx; border: 2rpx dashed var(--line, #C9B79A);
  border-radius: 14rpx; font-size: 28rpx; color: var(--ink-strong, #4F3A2E);
}
</style>
