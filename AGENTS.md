# Agent 须知

## 必读指针
- 意图 / 规则 → `docs/brief.md`（问能不能做、业务禁区时）
- 技术决策 → `docs/ARCHITECTURE-SPINE.md`（改存储、形态、模块边界时）
- 怎么用 → `README.md`（打开方式、数据安全、导出导入时）
- 视觉规范 → `docs/DESIGN.md`（改颜色、字体、组件样式时）
- 交互流程 → `docs/EXPERIENCE.md`（改页面流转、提醒、导入导出时）
- 打包出包 → `app/BUILD.md`

## 两个端，别改错地方

本仓库是**同一产品的两种形态**，存储层完全不同：

| 目录 | 形态 | 存储 | 改法 |
|---|---|---|---|
| `web/diary.html` | 单文件网页（CSS/HTML/JS 全在一个文件里） | IndexedDB | 改 `<style>` / `<script>` |
| `app/` | uni-app（Vue 2）安卓工程 | `_doc/diary_data.json` + storage 镜像 | 改 `.vue` / `common/*.js` |

**功能若两端都要，必须写两遍**——`store.js` 的 plus.io 那一套在网页端不存在，`diary.html` 的 IndexedDB 那一套在 App 端也不存在。不要试图抽一个共用数据层。

## 命令与陷阱
- `web/diary.html` 改完可用浏览器直接打开验证；数据在 IndexedDB，改数据库结构需同时写迁移或放弃旧数据。
- 网页版字体走 jsdelivr CDN（@fontsource/zcool-kuaile），断网首次打开会回退楷体，属预期，不要改成必须联网。
- App 端没有 Node 构建链，**不要引入 npm 依赖**：靠 HBuilderX 编译。
- 本仓库不含 Flutter 版遗留代码；历史文档提到的 `lib/`、`pubspec.yaml` 已不在仓库里。

## 政策与禁区
- 不引入任何构建工具、npm 依赖、外部 JS 库，保持网页版单文件零依赖。
- 不添加任何联网功能（字体 CDN 除外）；不发统计数据。
- 提醒功能受浏览器限制，只能尽力而为（应用内横幅 + 可选系统通知），不要承诺原生推送。

## 与默认不同的约定
- UI 主色米白/浅黄 + 棕色点缀，手绘风格手写字体，具体见 `docs/DESIGN.md`，不要用默认蓝紫配色。
- 单用户自用，不做登录、多语言、深色模式。

## 已观察到的坑

- **改 uni-app 代码必须做编译校验**：Vue 2 的 `<template>` 只能有一个根元素；给页面加装饰层时若并列放两个根 `<view>`，App 端会整页空白。仓库根跑 `tools/verify-vue.ps1`（静态检查：单根元素、标签配对、H5 标签误用、`@/` 导入是否存在、JSON 合法性）。有 Node 环境时更应用 `vue-template-compiler` 真编译一遍，光看浏览器预览不算测试。
- `App.vue` 已加 `onError` 显示错误弹窗，避免以后只给白屏——**不要删**。
- uni-app App 端字体：`url('/static/...')` 真机必失效；CSS 要用 `~@/` 别名指向编译目录，`uni.loadFontFace` 要用 `plus.io.convertLocalFileSystemURL('_www/static/...')`，两路都留。所以 `app/static/` 与 `app/common/fonts/` **两份 ttf 都要保留**，看起来重复但是故意的。
- 本机/公司网络下载大文件（约 1GB 级）会卡死，所以不走本地构建 APK，用 HBuilderX 云打包。
- 手机端兼容：微信内置浏览器内核老且 `file://` 存储受限，页面 JS 一旦报错日历就空白。新语法（`replaceAll`、无绑定 catch 等）必须避免，启动逻辑必须容错（存储失败也要渲染日历并出横幅提示）。改完 `web/diary.html` 用 `node --check` 校验内联脚本（有 Node 时）。
- **内联 JS 的注释/字符串里绝不能出现字面 `</script>`**——会把 HTML 脚本块提前截断、整个应用失效（已踩过：`currentHtmlWithData` 的注释里写了它导致文件损坏）。
- 固定宽度布局的元素（如 `#fab`）不要写死偏移量，要用 `max(16px, calc(50% - 224px))` 这类自适应写法，否则窄屏手机上会跑出屏幕。
- 导出含数据的 HTML 用 `'<!DOCTYPE html>\n' + document.documentElement.outerHTML`，序列化前要临时隐藏 banner/弹窗，避免把瞬时 UI 状态烤进文件；嵌入 JSON 必须把 `</` 转义为 `<\/`，读取时反转义。
- 「写回原文件」参考已有的 `品保部-工程师岗位能力矩阵-3.html` 实现（File System Access API + IndexedDB 存句柄）。注意：该 API 仅电脑版 Chrome/Edge 支持，手机浏览器一律不支持（绑定时要用 `fsSupported()` 优雅降级并提示）；字符串替换嵌入块时用函数替换，防止内容里的 `$` 被当替换模式。
