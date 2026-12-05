// 数据层 v3：状态整体保存在 _doc/diary_data_v3.json（真·文件），
// 同时镜像到 uni storage 加速读取与异常兜底；旧版 diary_data.json 只读不覆盖。
//
// 对外 API：ensureMigrated / loadState / saveState / saveImage / removeImage /
//          resolvePath / exportBackup / exportLegacyV2

import { normalizeState, migrateV2, createInitialState } from './migrate.js'
import { safeJsonParse } from './util.js'

const V3_FILE = 'diary_data_v3.json'
const V2_FILE = 'diary_data.json'
const TMP_FILE = 'diary_data_v3.tmp'
const BAK_FILE = 'diary_data_v3.bak'
const MIRROR_KEY = 'state_v3_mirror'
const IMG_DIR = 'images'

export function hasPlusIO() {
  // eslint-disable-next-line
  return typeof plus !== 'undefined' && !!(plus.io && plus.io.resolveLocalFileSystemURL)
}

function docRoot() {
  // eslint-disable-next-line
  return new Promise(function (resolve, reject) {
    plus.io.resolveLocalFileSystemURL('_doc/', function (entry) { resolve(entry) }, reject)
  })
}

function readText(name) {
  return new Promise(function (resolve) {
    if (!hasPlusIO()) return resolve(null)
    // eslint-disable-next-line
    plus.io.resolveLocalFileSystemURL('_doc/' + name, function (entry) {
      entry.file(function (file) {
        var reader = new plus.io.FileReader()
        reader.onloadend = function (e) { resolve(e.target.result) }
        reader.onerror = function () { resolve(null) }
        reader.readAsText(file, 'utf-8')
      }, function () { resolve(null) })
    }, function () { resolve(null) })
  })
}

function removeFile(name) {
  return new Promise(function (resolve) {
    if (!hasPlusIO()) return resolve()
    // eslint-disable-next-line
    plus.io.resolveLocalFileSystemURL('_doc/' + name, function (entry) {
      entry.remove(function () { resolve() }, function () { resolve() })
    }, function () { resolve() })
  })
}

function writeText(name, text) {
  if (!hasPlusIO()) return Promise.resolve()
  return removeFile(name).then(function () {
    return docRoot()
  }).then(function (root) {
    return new Promise(function (resolve, reject) {
      root.getFile(name, { create: true }, function (fileEntry) {
        fileEntry.createWriter(function (writer) {
          writer.onwriteend = function () { resolve() }
          writer.onerror = function (e) { reject(e) }
          writer.write(text)
        }, reject)
      }, reject)
    })
  })
}

function stamp() {
  var d = new Date()
  function p(n) { return n < 10 ? '0' + n : '' + n }
  return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '_' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds())
}

function readMirror() {
  try {
    return uni.getStorageSync(MIRROR_KEY) || null
  } catch (e) {
    return null
  }
}

function writeMirror(state) {
  try { uni.setStorageSync(MIRROR_KEY, state) } catch (e) {}
}

function readLegacyMirror() {
  try { return uni.getStorageSync('entries_mirror') || [] } catch (e) { return [] }
}

function parseV3(text) {
  if (!text) return null
  var r = safeJsonParse(text)
  if (!r.ok || !r.value || r.value.schemaVersion !== 3) return null
  return normalizeState(r.value)
}

// ---------------- 迁移入口 ----------------

function migrateFrom(entries) {
  var m = migrateV2({ entries: entries })
  return saveState(m.state).then(function () {
    return { ok: true, migrated: true, state: m.state, stats: m.stats }
  })
}

// App 启动时调用：保证 v3 文件存在；有旧数据就迁过来；失败保留旧文件并返回错误
export function ensureMigrated() {
  if (!hasPlusIO()) {
    var mirror = readMirror()
    var s = mirror && mirror.schemaVersion === 3 ? normalizeState(mirror) : null
    if (s) return Promise.resolve({ ok: true, migrated: false, state: s })
    var legacy = readLegacyMirror()
    if (legacy.length) return migrateFrom(legacy)
    var init = createInitialState()
    return saveState(init).then(function () {
      return { ok: true, migrated: true, state: init, stats: { entries: 0, records: 0, notebooks: 1 } }
    })
  }

  return readText(V3_FILE).then(function (txt) {
    var existing = parseV3(txt)
    if (existing) return { ok: true, migrated: false, state: existing }
    // v3 缺失或损坏：优先用 .bak 恢复（此时迁移已经发生过，不要拿旧数据再迁一遍）
    return readText(BAK_FILE).then(function (bak) {
      var fixed = parseV3(bak)
      if (fixed) {
        return saveState(fixed).then(function () {
          return { ok: true, migrated: false, state: fixed, repaired: true }
        })
      }
      return readText(V2_FILE).then(function (v2txt) {
        var entries = []
        if (v2txt) {
          var p = safeJsonParse(v2txt)
          if (p.ok) entries = (p.value && p.value.entries) || (Array.isArray(p.value) ? p.value : [])
        }
        if (!entries.length) entries = readLegacyMirror()
        var doMigrate = function () {
          if (!entries.length) {
            var init = createInitialState()
            return saveState(init).then(function () {
              return { ok: true, migrated: true, state: init, stats: { entries: 0, records: 0, notebooks: 1 } }
            })
          }
          return migrateFrom(entries)
        }
        // 迁移前把旧文件原样复制一份，任何情况下都不动原文件
        if (v2txt) {
          return writeText('diary_data_v2_backup_' + stamp() + '.json', v2txt).then(doMigrate)
        }
        return doMigrate()
      })
    })
  }).catch(function (err) {
    // 迁移失败：清掉半成品 v3，保住旧文件，交给 App 弹窗提示并允许重试
    return removeFile(V3_FILE).then(function () {
      return { ok: false, error: String((err && err.message) || err || '迁移失败') }
    })
  })
}

// App 启动与各页面共用的「迁移完成」Promise：只跑一次，失败可重试
var readyPromise = null
var readyResult = null

export function ensureReady() {
  if (!readyPromise) {
    readyPromise = ensureMigrated().then(function (res) {
      readyResult = res
      return res
    })
  }
  return readyPromise
}

export function retryReady() {
  readyPromise = ensureMigrated().then(function (res) {
    readyResult = res
    return res
  })
  return readyPromise
}

export function loadState() {
  if (!hasPlusIO()) {
    var m = readMirror()
    return Promise.resolve(m && m.schemaVersion === 3 ? normalizeState(m) : createInitialState())
  }
  return readText(V3_FILE).then(function (txt) {
    var s = parseV3(txt)
    if (s) return s
    return readText(BAK_FILE).then(function (bak) {
      var b = parseV3(bak)
      if (b) return b
      var mirror = readMirror()
      return mirror && mirror.schemaVersion === 3 ? normalizeState(mirror) : createInitialState()
    })
  })
}

// ---------------- 保存（串行 + 原子写 + 备份） ----------------

var writeChain = Promise.resolve()

function doWrite(state) {
  var text = JSON.stringify(state)
  return writeText(TMP_FILE, text).then(function () {
    return readText(TMP_FILE)
  }).then(function (back) {
    var r = safeJsonParse(back || '')
    if (!r.ok) throw new Error('临时文件校验失败')
    return readText(V3_FILE)
  }).then(function (prev) {
    if (prev) return writeText(BAK_FILE, prev)
  }).then(function () {
    return writeText(V3_FILE, text)
  }).then(function () {
    return removeFile(TMP_FILE)
  })
}

export function saveState(state) {
  var next = normalizeState(state)
  next.savedAt = Date.now()
  // 关键：保存后同步更新缓存里的状态，页面下一次 ensureReady() 才能看到新数据
  // （否则导入旧备份、批量改动后回到书架会看不到变化）
  if (readyResult) readyResult.state = next
  writeMirror(next)
  if (!hasPlusIO()) return Promise.resolve(next)
  writeChain = writeChain.then(function () {
    return doWrite(next).catch(function (e) {
      console.warn('写入数据文件失败', e)
    })
  })
  return writeChain.then(function () { return next })
}

// ---------------- 图片 ----------------

export function saveImage(tempPath) {
  if (!hasPlusIO()) return Promise.resolve(tempPath)
  return docRoot().then(function (root) {
    return new Promise(function (resolve, reject) {
      root.getDirectory(IMG_DIR, { create: true }, function (dir) {
        var name = 'img_' + Date.now() + '_' + Math.floor(Math.random() * 1000) + '.jpg'
        // eslint-disable-next-line
        plus.io.resolveLocalFileSystemURL(tempPath, function (src) {
          src.copyTo(dir, name, function () { resolve('_doc/' + IMG_DIR + '/' + name) }, reject)
        }, reject)
      }, reject)
    })
  })
}

export function removeImage(rel) {
  return new Promise(function (resolve) {
    if (!hasPlusIO()) return resolve()
    // eslint-disable-next-line
    plus.io.resolveLocalFileSystemURL(rel, function (e) {
      e.remove(function () { resolve() }, function () { resolve() })
    }, function () { resolve() })
  })
}

export function resolvePath(rel) {
  if (!rel) return ''
  if (!hasPlusIO()) return rel
  // eslint-disable-next-line
  try { return plus.io.convertLocalFileSystemURL(rel) } catch (e) { return rel }
}

// ---------------- 导出 ----------------

export function exportBackup(state) {
  if (!hasPlusIO()) return Promise.reject(new Error('仅在手机 App 内可导出'))
  var normalized = normalizeState(state)
  var payload = {
    schemaVersion: 3,
    exportedAt: new Date().toISOString(),
    notebooks: normalized.notebooks,
    records: normalized.records
  }
  var name = 'diary_backup_' + stamp() + '.json'
  return writeText(name, JSON.stringify(payload)).then(function () {
    return '_doc/' + name
  })
}

// 迁移失败时把旧版数据原样导出一份，供用户保留
export function exportLegacyV2() {
  if (!hasPlusIO()) return Promise.reject(new Error('仅在手机 App 内可导出'))
  return readText(V2_FILE).then(function (txt) {
    if (!txt) throw new Error('没有找到旧版数据文件')
    var name = 'diary_data_v2_export_' + stamp() + '.json'
    return writeText(name, txt).then(function () { return '_doc/' + name })
  })
}

export function readV2Text() {
  return readText(V2_FILE)
}
