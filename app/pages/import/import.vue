<template>
  <view class="page-root" :class="styleClass" :style="themeStyle">
    <ui-art group="pages" name="import"></ui-art>
    <view class="paper-lines" :style="wallpaperStyle"></view>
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
          <view class="btn-hand" @click="chooseFile">选择文件</view>
          <view class="btn-hand" @click="clearText">清空</view>
        </view>
        <view class="path-row">
          <input class="ipt path-ipt" v-model="filePath" confirm-type="done" placeholder="或输入文件路径" @confirm="readPath" />
          <view class="btn-hand" @click="readPath">读取路径</view>
        </view>
      </view>

      <view class="card paper-card">
        <view class="muted tip">
          导入规则：旧版日记会进入一个新本子「旧版导入 YYYY-MM-DD」，不会覆盖现有数据；同一天多条会按时间分别保留。导入完成后建议回书架确认条数。
        </view>
      </view>

      <view class="save-bar">
        <view class="btn-hand btn-hand-primary run" @click="doImport">开始导入</view>
      </view>

      <app-ui ref="ui"></app-ui>
    </view>
  </view>
</template>

<script>
import { ensureReady, saveState } from '@/common/store.js'
import { parseBackup, mergeBackup } from '@/common/import.js'
import uiMixin from '@/common/ui-mixin.js'
import AppUI from '@/components/AppUI/AppUI.vue'

import UiArt from '@/components/UiArt/UiArt.vue'

export default {
  components: { UiArt, 'app-ui': AppUI },
  mixins: [uiMixin],
  data() {
    return { text: '', importing: false, filePath: '' }
  },
  onShow() {
    this.syncTheme()
  },
  methods: {
    readClipboard() {
      const self = this
      uni.getClipboardData({
        success(res) {
          const data = res && res.data ? String(res.data) : ''
          if (!data) {
            self.uiToast('剪贴板是空的')
            return
          }
          self.text = data
          self.uiToast('已读取剪贴板')
        },
        fail() {
          self.uiToast('读取剪贴板失败')
        }
      })
    },
    clearText() {
      this.text = ''
    },
    // 从多个目录里找 .json 备份：App 下载目录 / 文档目录 / 公共下载目录
    readDownloads() {
      // eslint-disable-next-line
      if (typeof plus === "undefined") {
        this.uiToast("仅手机 App 内可用")
        return
      }
      const self = this
      const dirs = ["_downloads/", "_documents/", "_doc/", "file:///storage/emulated/0/Download/"]
      const found = []
      let pending = dirs.length
      function done() {
        pending--
        if (pending > 0) return
        if (!found.length) {
          self.uiToast("没找到 .json，请把文件放到下载目录或用剪贴板")
          return
        }
        self.uiSheet({
          title: "选择备份文件",
          items: found.slice(0, 8).map(function (f) { return { label: f.name } })
        }).then(function (idx) {
          if (idx < 0) return
          self.readPlusEntry(found[idx])
        })
      }
      dirs.forEach(function (dir) {
        plus.io.resolveLocalFileSystemURL(dir, function (entry) {
          entry.createReader().readEntries(function (list) {
            ;(list || []).forEach(function (e) {
              if (!e.isFile || !/\.json$/i.test(e.name)) return
              const dup = found.some(function (f) { return f.fullPath === e.fullPath })
              if (!dup) found.push(e)
            })
            done()
          }, done)
        }, done)
      })
    },
    chooseFile() {
      // eslint-disable-next-line
      if (typeof plus === 'undefined') { this.uiToast('仅手机 App 内可用'); return }
      const self = this
      try {
        // eslint-disable-next-line
        const main = plus.android.runtimeMainActivity()
        // eslint-disable-next-line
        const Intent = plus.android.importClass('android.content.Intent')
        const intent = new Intent(Intent.ACTION_OPEN_DOCUMENT)
        intent.addCategory(Intent.CATEGORY_OPENABLE)
        intent.setType('*/*')
        main.onActivityResult = function (requestCode, resultCode, data) {
          if (requestCode !== 1001) return
          if (resultCode !== -1 || !data) { self.uiToast('没有选择文件'); return }
          try {
            const uri = data.getData()
            const input = main.getContentResolver().openInputStream(uri)
            const BufferedReader = plus.android.importClass('java.io.BufferedReader')
            const InputStreamReader = plus.android.importClass('java.io.InputStreamReader')
            const reader = new BufferedReader(new InputStreamReader(input, 'UTF-8'))
            let text = ''
            let line = reader.readLine()
            while (line !== null) { text += line + '\n'; line = reader.readLine() }
            reader.close()
            self.text = text
            self.uiToast('已读取文件')
          } catch (e) {
            self.uiToast('读取文件失败')
          }
        }
        main.startActivityForResult(intent, 1001)
      } catch (e) {
        self.uiToast('打开文件选择器失败')
      }
    },
    readPlusEntry(entry) {
      if (!entry) return
      const self = this
      entry.file(function (file) {
        const fr = new plus.io.FileReader()
        fr.onloadend = function (e) {
          self.text = e.target.result || ""
          self.uiToast("已读取 " + entry.name)
        }
        fr.readAsText(file, "utf-8")
      }, function () { self.uiToast("文件读取失败") })
    },
    readPath() {
      // eslint-disable-next-line
      if (typeof plus === "undefined") { this.uiToast("仅手机 App 内可用"); return }
      const raw = String(this.filePath || "").trim()
      if (!raw) { this.uiToast("请先输入文件路径"); return }
      const self = this
      const path = /^file:\/\//i.test(raw) ? raw : "file://" + raw
      plus.io.resolveLocalFileSystemURL(path, function (entry) {
        if (entry.isDirectory) {
          entry.createReader().readEntries(function (list) {
            const f = (list || []).filter(function (x) { return x.isFile && /\.json$/i.test(x.name) })[0]
            if (!f) { self.uiToast("这个目录里没有 .json"); return }
            self.readPlusEntry(f)
          })
          return
        }
        self.readPlusEntry(entry)
      }, function () { self.uiToast("读不到这个路径，请检查文件是否存在") })
    },
    doImport() {
      if (this.importing) return
      const self = this
      let parsed
      try {
        parsed = parseBackup(this.text)
      } catch (e) {
        this.uiAlert({ title: '无法导入', content: String((e && e.message) || e) })
        return
      }
      this.importing = true
      this.uiLoading('正在导入')
      ensureReady().then(function (res) {
        if (!res || !res.ok) {
          self.uiHideLoading()
          self.importing = false
          self.uiAlert({ title: '导入失败', content: '当前数据没能读取，请先回书架看错误提示。' })
          return
        }
        let merged
        try {
          merged = mergeBackup(res.state, parsed)
        } catch (e) {
          self.uiHideLoading()
          self.importing = false
          self.uiAlert({ title: '导入失败', content: String((e && e.message) || e) })
          return
        }
        saveState(merged.state).then(function () {
          self.uiHideLoading()
          self.importing = false
          if (!merged.stats.records) {
            self.uiAlert({ title: '没有可导入的内容', content: '备份里没有解析出任何记录。' })
            return
          }
          self.uiAlert({
            title: '导入完成',
            content: '新增 ' + merged.stats.records + ' 条记录、' + merged.stats.notebooks + ' 个本子。\n旧照片文件不会随备份恢复。',
            confirmText: '回书架'
          }).then(function () { uni.navigateBack() })
        }).catch(function (e) {
          self.uiHideLoading()
          self.importing = false
          self.uiAlert({ title: '保存失败', content: String((e && e.message) || e) })
        })
      }).catch(function () {
        self.uiHideLoading()
        self.importing = false
        self.uiToast('导入失败')
      })
    }
  }
}
</script>

<style>
.wrap { padding: 20rpx 24rpx calc(180rpx + env(safe-area-inset-bottom)); }
.title { font-size: 34rpx; margin-bottom: 8rpx; }
.tip { line-height: 1.7; margin-bottom: 12rpx; }
.warn { color: var(--danger, #C0654A); }
.ipt {
  width: 100%; min-height: 420rpx; background-color: var(--card, #FFF7DE);
  border: 3rpx solid var(--muted, #D2BC96); border-radius: 20rpx;
  padding: 18rpx; font-size: 24rpx; line-height: 1.5; color: var(--ink, #6B4F3F);
}
.ops { display: flex; margin-top: 16rpx; }
.ops .btn-hand { flex: 1; margin: 0 8rpx; font-size: 27rpx; }
.save-bar {
  position: fixed; left: 0; right: 0; bottom: 0; z-index: 50;
  padding: 14rpx 24rpx calc(14rpx + env(safe-area-inset-bottom));
  background-color: rgba(253, 249, 240, 0.96);
  border-top: 2rpx dashed var(--line-soft, #E6D6BA);
}
.run { font-size: 32rpx; padding: 22rpx 0; }
.path-row { display: flex; align-items: center; margin-top: 14rpx; }
.path-ipt { flex: 1; height: 88rpx; min-height: 88rpx; max-height: 88rpx; line-height: 88rpx; font-size: 24rpx; padding: 0 18rpx; border: 2rpx dashed var(--line, #C9B79A); border-radius: 14rpx; margin-right: 12rpx; }
</style>
