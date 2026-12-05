<template>
  <view class="page-root">
    <view class="paper-lines"></view>
    <view class="wrap screen">
      <view class="card paper-card">
        <view class="muted tip">
          把旧版 App 导出的备份文件（diary_backup_*.json 或 diary_data.json）内容完整复制，粘贴到下面。也可以先复制到剪贴板，再点「从剪贴板读取」。
        </view>
        <view class="muted tip warn">
          注意：旧版备份只含文字和字段，不含照片文件；换成新证书重装后，旧照片无法自动找回。
        </view>
        <textarea
          class="ipt"
          v-model="text"
          :maxlength="-1"
          placeholder="在这里粘贴备份 JSON，例如 {&quot;savedAt&quot;:...,&quot;entries&quot;:[...]}"
          auto-height
        ></textarea>
        <view class="ops">
          <view class="btn-hand" @click="readClipboard">从剪贴板读取</view>
          <view class="btn-hand" @click="readDownloads">从下载目录选</view>
          <view class="btn-hand" @click="clearText">清空</view>
        </view>
      </view>

      <view class="card paper-card">
        <view class="muted tip">
          导入规则：旧版日记会进入一个新本子「旧版导入 YYYY-MM-DD」，不会覆盖现有数据；同一天多条会按时间合并成一条。导入完成后建议回书架确认条数。
        </view>
      </view>

      <view class="save-bar">
        <view class="btn-hand btn-hand-primary run" @click="doImport">开始导入</view>
      </view>
    </view>
  </view>
</template>

<script>
import { ensureReady, saveState } from '@/common/store.js'
import { parseBackup, mergeBackup } from '@/common/import.js'

export default {
  data() {
    return { text: '', importing: false }
  },
  methods: {
    readClipboard() {
      const self = this
      uni.getClipboardData({
        success(res) {
          const data = res && res.data ? String(res.data) : ''
          if (!data) {
            uni.showToast({ title: '剪贴板是空的', icon: 'none' })
            return
          }
          self.text = data
          uni.showToast({ title: '已读取剪贴板', icon: 'none' })
        },
        fail() {
          uni.showToast({ title: '读取剪贴板失败', icon: 'none' })
        }
      })
    },
    clearText() {
      this.text = ''
    },
    // 从公共下载目录里找 .json 备份（适合把备份文件另存到「下载」的情况）
    readDownloads() {
      // eslint-disable-next-line
      if (typeof plus === 'undefined') {
        uni.showToast({ title: '仅手机 App 内可用', icon: 'none' })
        return
      }
      const self = this
      // eslint-disable-next-line
      plus.io.resolveLocalFileSystemURL('_downloads/', function (entry) {
        const reader = entry.createReader()
        reader.readEntries(function (list) {
          const files = (list || []).filter(function (e) {
            return e.isFile && /\.json$/i.test(e.name)
          })
          if (!files.length) {
            uni.showToast({ title: '下载目录里没有 .json 文件', icon: 'none' })
            return
          }
          uni.showActionSheet({
            itemList: files.slice(0, 6).map(function (f) { return f.name }),
            success(res) {
              const f = files[res.tapIndex]
              if (!f) return
              f.file(function (file) {
                const fr = new plus.io.FileReader()
                fr.onloadend = function (e) {
                  self.text = e.target.result || ''
                  uni.showToast({ title: '已读取 ' + f.name, icon: 'none' })
                }
                fr.readAsText(file, 'utf-8')
              })
            }
          })
        }, function () {
          uni.showToast({ title: '读取下载目录失败', icon: 'none' })
        })
      }, function () {
        uni.showToast({ title: '没有下载目录权限', icon: 'none' })
      })
    },
    doImport() {
      if (this.importing) return
      const self = this
      let parsed
      try {
        parsed = parseBackup(this.text)
      } catch (e) {
        uni.showModal({ title: '无法导入', content: String((e && e.message) || e), showCancel: false })
        return
      }
      this.importing = true
      uni.showLoading({ title: '正在导入' })
      ensureReady().then(function (res) {
        if (!res || !res.ok) {
          uni.hideLoading()
          self.importing = false
          uni.showModal({ title: '导入失败', content: '当前数据没能读取，请先回书架看错误提示。', showCancel: false })
          return
        }
        let merged
        try {
          merged = mergeBackup(res.state, parsed)
        } catch (e) {
          uni.hideLoading()
          self.importing = false
          uni.showModal({ title: '导入失败', content: String((e && e.message) || e), showCancel: false })
          return
        }
        saveState(merged.state).then(function () {
          uni.hideLoading()
          self.importing = false
          if (!merged.stats.records) {
            uni.showModal({ title: '没有可导入的内容', content: '备份里没有解析出任何记录。', showCancel: false })
            return
          }
          uni.showModal({
            title: '导入完成',
            content: '新增 ' + merged.stats.records + ' 条记录、' + merged.stats.notebooks + ' 个本子。\n旧照片文件不会随备份恢复。',
            confirmText: '回书架',
            showCancel: false,
            success() { uni.navigateBack() }
          })
        }).catch(function (e) {
          uni.hideLoading()
          self.importing = false
          uni.showModal({ title: '保存失败', content: String((e && e.message) || e), showCancel: false })
        })
      }).catch(function () {
        uni.hideLoading()
        self.importing = false
        uni.showToast({ title: '导入失败', icon: 'none' })
      })
    }
  }
}
</script>

<style>
.wrap { padding: 20rpx 24rpx calc(180rpx + env(safe-area-inset-bottom)); }
.title { font-size: 34rpx; margin-bottom: 8rpx; }
.tip { line-height: 1.7; margin-bottom: 12rpx; }
.warn { color: #C0654A; }
.ipt {
  width: 100%; min-height: 420rpx; background-color: #FFF7DE;
  border: 3rpx solid #D2BC96; border-radius: 20rpx;
  padding: 18rpx; font-size: 24rpx; line-height: 1.5; color: #6B4F3F;
}
.ops { display: flex; margin-top: 16rpx; }
.ops .btn-hand { flex: 1; margin: 0 8rpx; font-size: 27rpx; }
.save-bar {
  position: fixed; left: 0; right: 0; bottom: 0; z-index: 30;
  padding: 14rpx 24rpx calc(14rpx + env(safe-area-inset-bottom));
  background-color: rgba(253, 249, 240, 0.96);
  border-top: 2rpx dashed #E6D6BA;
}
.run { font-size: 32rpx; padding: 22rpx 0; }
</style>
