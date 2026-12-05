<template>
  <view class="page-root" :class="styleClass" :style="themeStyle">
    <ui-art group="pages" name="search"></ui-art>
    <view class="paper-lines" :style="wallpaperStyle"></view>
    <view class="wrap screen">
      <view class="doodle doodle-star">✦</view>
      <input class="search-input" v-model="keyword" placeholder="搜遍所有本子的标题和正文…" confirm-type="search" />
      <view v-if="!keyword.trim()" class="empty muted">输入关键字开始搜索</view>
      <view v-else-if="!results.length" class="empty muted">没有找到相关的记录</view>

      <view v-for="g in groups" :key="g.notebook.id" class="group">
        <view class="group-head">
          <view class="group-mark" :style="{ backgroundColor: g.cover.bg, color: g.cover.ink, borderColor: g.cover.ink }">{{ g.cover.mark }}</view>
          <text class="group-title">{{ g.notebook.title }}</text>
          <text class="group-count">{{ g.items.length }} 条</text>
        </view>
        <view class="hit paper-card" v-for="hit in g.items" :key="hit.record.id" @click="open(hit)">
          <view class="hit-meta">
            <text class="hit-time">{{ hit.dateLabel }}</text>
          </view>
          <text class="hit-text">{{ hit.snippet }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { ensureReady } from '@/common/store.js'
import { searchState } from '@/common/search.js'
import { getType } from '@/common/schema.js'
import { shortDayText } from '@/common/card-helpers.js'
import uiMixin from '@/common/ui-mixin.js'

import UiArt from '@/components/UiArt/UiArt.vue'

export default {
  components: { UiArt },
  mixins: [uiMixin],
  data() {
    return { keyword: '', state: null, results: [] }
  },
  computed: {
    groups() {
      const out = []
      const map = {}
      this.results.forEach(function (hit) {
        const id = hit.notebook.id
        if (!map[id]) {
          map[id] = { notebook: hit.notebook, cover: getType(hit.notebook.type).cover, items: [] }
          out.push(map[id])
        }
        map[id].items.push({
          record: hit.record,
          snippet: hit.snippet,
          dateLabel: shortDayText(hit.record.occurredAt)
        })
      })
      return out
    }
  },
  watch: {
    keyword() { this.run() }
  },
  onShow() {
    this.syncTheme()
    const self = this
    ensureReady().then(function (res) {
      if (res && res.ok) {
        self.state = res.state
        self.run()
      }
    })
  },
  methods: {
    run() {
      if (!this.state) return
      this.results = searchState(this.state, this.keyword)
    },
    open(hit) {
      uni.navigateTo({ url: '/pages/record/record?recordId=' + hit.record.id })
    }
  }
}
</script>

<style>
.wrap { padding: 20rpx 24rpx; }
.search-input {
  background-color: var(--card, #FFF7DE); border: 3rpx solid var(--muted, #D2BC96);
  border-radius: 24rpx 10rpx 22rpx 12rpx / 12rpx 22rpx 10rpx 24rpx;
  padding: 16rpx 22rpx; font-size: 29rpx; color: var(--ink, #6B4F3F); margin-bottom: 10rpx;
  height: 88rpx; line-height: 56rpx;
}
.empty { text-align: center; padding: 120rpx 0; }
.group { margin-top: 20rpx; }
.group-head { display: flex; align-items: center; margin-bottom: 10rpx; }
.group-mark {
  width: 52rpx; height: 52rpx; line-height: 48rpx; text-align: center;
  border: 3rpx solid var(--muted, #D2BC96); border-radius: 14rpx 22rpx 12rpx 20rpx / 20rpx 12rpx 22rpx 14rpx;
  font-size: 24rpx; margin-right: 12rpx;
}
.group-title { font-size: 28rpx; color: var(--ink, #6B4F3F); }
.group-count { margin-left: 10rpx; font-size: 21rpx; color: var(--muted, #D2BC96); }
.hit { padding: 16rpx 20rpx; }
.hit-meta { display: flex; }
.hit-time { font-size: 21rpx; color: var(--ink-soft, #B79A72); }
.hit-text { display: block; margin-top: 6rpx; font-size: 27rpx; color: var(--ink, #6B4F3F); line-height: 1.6; }
</style>
