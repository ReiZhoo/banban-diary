// 数据层：日记以 JSON 文件形式保存在应用文档目录（真·存文件），
// 同时镜像到 uni storage 加速读取，文件为准。

const DATA_FILE = 'diary_data.json';
const IMG_DIR = 'images';

// App 环境用真实文件；H5/预览环境回退到 storage（也便于开发期验证）
function hasPlusIO() {
  // eslint-disable-next-line
  return typeof plus !== 'undefined' && !!(plus.io && plus.io.resolveLocalFileSystemURL);
}

function docRoot() {
  // eslint-disable-next-line
  return new Promise((resolve, reject) => {
    plus.io.resolveLocalFileSystemURL('_doc/', (entry) => resolve(entry), reject);
  });
}

function readFileEntry(fileEntry) {
  return new Promise((resolve, reject) => {
    fileEntry.file((file) => {
      const reader = new plus.io.FileReader();
      reader.onloadend = (e) => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsText(file, 'utf-8');
    }, reject);
  });
}

function readDataFile() {
  // eslint-disable-next-line
  return new Promise((resolve) => {
    plus.io.resolveLocalFileSystemURL('_doc/' + DATA_FILE,
      (entry) => readFileEntry(entry).then((txt) => {
        try { resolve(JSON.parse(txt)); } catch (e) { resolve(null); }
      }).catch(() => resolve(null)),
      () => resolve(null) // 文件不存在 = 还没写过
    );
  });
}

function writeDataFile(obj) {
  return docRoot().then((root) => new Promise((resolve, reject) => {
    root.getFile(DATA_FILE, { create: true }, (fileEntry) => {
      fileEntry.createWriter((writer) => {
        writer.onwriteend = () => resolve();
        writer.onerror = reject;
        writer.write(JSON.stringify(obj));
      }, reject);
    }, reject);
  }));
}

export function loadEntries() {
  if (!hasPlusIO()) {
    try { return Promise.resolve(uni.getStorageSync('entries_mirror') || []); } catch (e) { return Promise.resolve([]); }
  }
  return readDataFile().then((data) => {
    let arr = (data && data.entries) || [];
    // 文件为空但本地镜像有数据（上次写文件失败）时，以镜像为准，避免丢日记
    if (!arr.length) {
      try { const mirror = uni.getStorageSync('entries_mirror') || []; if (mirror.length) arr = mirror; } catch (e) {}
    }
    try { uni.setStorageSync('entries_mirror', arr); } catch (e) {}
    return arr;
  }).catch(() => {
    try { return uni.getStorageSync('entries_mirror') || []; } catch (e) { return []; }
  });
}

export function saveEntries(arr) {
  const payload = { savedAt: Date.now(), entries: arr };
  try { uni.setStorageSync('entries_mirror', arr); } catch (e) {}
  if (!hasPlusIO()) return Promise.resolve();
  // 写文件失败不阻断保存流程（镜像已在内存/本地，下次启动仍能恢复）
  return writeDataFile(payload).catch((e) => { console.warn('写入数据文件失败', e); });
}

// 快速同步读（页面渲染用），进页面时仍应以 loadEntries 为准
export function peekEntries() {
  try { return uni.getStorageSync('entries_mirror') || []; } catch (e) { return []; }
}

// 把临时图片拷进应用目录，返回相对路径
export function saveImage(tempPath) {
  if (!hasPlusIO()) return Promise.resolve(tempPath); // H5 直接用临时路径
  return docRoot().then((root) => new Promise((resolve, reject) => {
    root.getDirectory(IMG_DIR, { create: true }, (dir) => {
      const name = 'img_' + Date.now() + '_' + Math.floor(Math.random() * 1000) + '.jpg';
      // eslint-disable-next-line
      plus.io.resolveLocalFileSystemURL(tempPath, (src) => {
        src.copyTo(dir, name, () => resolve('_doc/' + IMG_DIR + '/' + name), reject);
      }, reject);
    }, reject);
  }));
}

export function removeImage(rel) {
  // eslint-disable-next-line
  return new Promise((resolve) => {
    plus.io.resolveLocalFileSystemURL(rel, (e) => e.remove(() => resolve(), () => resolve()), () => resolve());
  });
}

// 显示用绝对路径
export function resolvePath(rel) {
  if (!hasPlusIO()) return rel;
  // eslint-disable-next-line
  return plus.io.convertLocalFileSystemURL(rel);
}

// 导出：把数据文件复制一份带日期名字，供系统分享
export function exportDataFile() {
  if (!hasPlusIO()) return Promise.reject(new Error('仅在手机 App 内可导出文件'));
  return docRoot().then((root) => new Promise((resolve, reject) => {
    const name = 'diary_backup_' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '.json';
    // eslint-disable-next-line
    plus.io.resolveLocalFileSystemURL('_doc/' + DATA_FILE, (src) => {
      src.copyTo(root, name, (e) => resolve(e.fullPath || name), reject);
    }, () => reject(new Error('还没有数据文件')));
  }));
}
