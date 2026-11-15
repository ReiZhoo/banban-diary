<template>
  <view class="page-root">
  <view class="paper-lines"></view>
  <view class="wrap screen">
    <view class="doodle doodle-star">✦</view>
    <input class="search-input paper-card" v-model="keyword" placeholder="找找以前写过的…" @input="doSearch" />
    <view v-if="!keyword.trim()" class="empty muted">输入关键字开始搜索</view>
    <view v-else-if="!results.length" class="empty muted">没有找到相关日记</view>
    <view class="paper-card" v-for="e in results" :key="e.createdAt" @click="open(e)">
      <view class="meta">
        <text class="time">{{ e.date }} {{ e.time }}</text>
      </view>
      <text class="body">{{ e.text }}</text>
    </view>
  </view>
  </view>
</template>

<script>
import { loadEntries } from '@/common/store.js'

export default {
  data() {
    return { keyword: '', results: [] };
  },
  methods: {
    open(e) {
      uni.navigateTo({
        url: '/pages/edit/edit?date=' + e.date + '&createdAt=' + encodeURIComponent(e.createdAt)
      });
    },
    doSearch() {
      const q = this.keyword.trim();
      if (!q) { this.results = []; return; }
      loadEntries().then((entries) => {
        this.results = entries
          .filter((e) => e.text && e.text.indexOf(q) >= 0)
          .sort((a, b) => b.date.localeCompare(a.date));
      });
    }
  }
}
</script>

<style>
.wrap { padding: 20rpx 24rpx; }
.search-input { margin-bottom: 10rpx; }
.empty { text-align: center; padding: 120rpx 0; }
.meta { display: flex; }
.time { color: #9A6B45; font-size: 26rpx; }
.body { display: block; margin-top: 10rpx; font-size: 30rpx; line-height: 1.6; }
</style>
