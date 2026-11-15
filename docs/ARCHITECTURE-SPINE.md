# 架构脊骨

> 2026-11-14 决策升级：为满足"手机上数据真正存进文件 + 定时通知"，在网页版之外启动 **uni-app 原生 APP 路线**（代码在 `日记本-uniapp/`），通过 HBuilderX 云打包出 APK（免费，公共证书）。网页版 diary.html 保留可用。

## 决策

| 主题 | 选择 | 否决 | 为什么 |
|------|------|------|--------|
| 产品形态 | 单文件网页 `diary.html`（手机浏览器打开） | Flutter 原生 APP（构建需下载约 4GB SDK）/ uni-app 云打包 | 用户网络环境无法完成大文件下载，网页版零下载零安装即可用；代价是定时提醒只能尽力而为 |
| 数据存储 | IndexedDB + localStorage（提醒设置） | SQLite / 文件 | 浏览器环境唯一可靠的本地大容量存储；file:// 下 Chrome/Edge 均支持 |
| 图片存储 | canvas 压缩（最长边 800px、JPEG 0.65）后以 dataURL 存 IndexedDB | 存原始文件 / File 引用 | dataURL 自包含，导出/导入简单；个人使用量级可控 |
| 手写字体 | CDN 按需加载「马善政 Ma Shan Zheng」，离线时回退楷体/系统字体 | 打包内嵌字体 | 网页版要求零安装；首次加载需联网一次，之后浏览器有缓存 |
| 日历 | 自绘 HTML/CSS 月视图 | 引第三方日历库 | 需求简单（月视图+打点），避免外部依赖 |
| 图标 | 内联 SVG 手绘线条风 | 字体图标 / Emoji | 与手绘风格统一，零依赖 |
| 导出/导入 | JSON 全量导出 + 合并导入 | 只存不导 | 浏览器数据易被「清除浏览数据」误删，必须有兜底（网页版新增，APP 版无此项） |

## uni-app 版要点（日记本-uniapp/）
- 数据层 `common/store.js`：日记 JSON 直接写文件（`_doc/diary_data.json`，plus.io），storage 只做镜像加速——这是"数据存进文件"的落地。
- 提醒 `common/notify.js`：plus.push 本地通知（离线可用），App 启动/设置变更时清空重排。
- 图片拷贝进 `_doc/images/`，数据库存相对路径，显示时 convertLocalFileSystemURL。
- 心情/天气用文字标签图标（uni-app 无内联 SVG），延续米白/浅黄/棕手绘风。
- 打包：manifest.json 的 appid 留空，首次在 HBuilderX 云打包时会自动生成；公共证书，免费。

## 边界
- 全部代码在 `diary.html` 单文件内：CSS（视觉规范见 docs/DESIGN.md）、HTML（5 个区块对应 5 个页面）、JS。
- JS 内部分层：`db`（IndexedDB 封装）→ `state/render`（页面渲染）→ `reminder`（提醒检查）。
- 提醒设置存 localStorage，日记数据存 IndexedDB，两者不可混用。

## 仍未拍板
- 统计页（月度心情分布）是否做——默认不做，属可选增强。
- Flutter 版代码保留在 `lib/` 与 `pubspec.yaml`（未完成、未验证），将来若网络允许再做原生版；当前不维护。
