# 斑斑的日记

个人自用的**手绘风离线日记本**。同一个产品的两个形态，装在同一个仓库里：

| 目录 | 形态 | 存储 | 产物 |
|---|---|---|---|
| [`app/`](app/) | uni-app（Vue 2）安卓 App | `_doc/diary_data.json` + storage 镜像 | `.apk` |
| [`web/`](web/) | 单文件网页版 | IndexedDB | 一个 `diary.html`，发到手机浏览器直接打开 |

两套实现**存储层完全不同**，功能若两端都要，需要分别实现。

## 功能

- 日历首页，有日记的日子按**心情颜色**标点
- 点日期进当天列表，一天可记多条：文字 + 图片 + 心情 + 天气
- 关键字搜索历史日记
- 每日提醒（App 端用本地通知；网页端受浏览器限制，只能应用内横幅 + 尽力系统通知）
- 导出备份文件

## 快速开始

### 网页版

不需要任何工具。把 `web/diary.html` 发到手机，用 Chrome / Edge 打开即可；桌面上双击也行。

数据保存在**当前浏览器的 IndexedDB** 里，清浏览器数据就会丢，记得留导出的备份文件。

### 安卓 App

需要 **HBuilderX（App 开发版）** + DCloud 账号。完整步骤见 [`app/BUILD.md`](app/BUILD.md)，简版：

1. HBuilderX →「文件 → 导入 → 从本地目录导入」→ 选 `app/` 目录
2. 登录 DCloud 账号
3. 「发行 → 原生App-云打包」→ Android → **公共测试证书** → 打包
4. 下载 APK 传到手机安装

> 用公共测试证书 + appid `__UNI__BC148BA`，新包签名与旧包一致，可以**覆盖安装、数据不丢**。
> 换了自有证书或改了 appid 就只能卸载重装——卸载会删掉 `diary_data.json`，务必先在设置页导出备份。

## 目录结构

```
banban-diary/
├── app/                    uni-app 安卓工程
│   ├── App.vue             全局样式、字体加载、错误兜底
│   ├── main.js             入口
│   ├── pages.json          路由表
│   ├── manifest.json       应用配置（appid、图标、权限）
│   ├── common/
│   │   ├── store.js        数据层：读写 diary_data.json、图片、导出
│   │   ├── notify.js       每日提醒（plus.push 本地通知）
│   │   └── fonts/          手写字体（CSS 用）
│   ├── pages/              home / day / edit / search / settings
│   ├── static/             图标、字体（运行期用）、启动图
│   └── BUILD.md            云打包步骤
├── web/
│   └── diary.html          单文件网页版
├── docs/
│   ├── brief.md            意图与规则（能不能做、业务禁区）
│   ├── ARCHITECTURE-SPINE.md  技术决策与模块边界
│   ├── DESIGN.md           视觉规范（配色、字体、组件样式）
│   └── EXPERIENCE.md       交互流程（页面流转、提醒、导入导出）
└── AGENTS.md               给 AI 协作工具的须知（坑与约定）
```

## 开发须知（重要）

- **改代码前先读 [`AGENTS.md`](AGENTS.md)**，里面记了踩过的坑（模板多根元素导致白屏、字体双路径、`</script>` 截断等）
- 视觉规范见 [`docs/DESIGN.md`](docs/DESIGN.md)：米白纸底 + 棕色点缀 + 手写字体，不要用默认蓝紫配色
- 单用户自用，不做登录、多语言、深色模式
- 不引入联网功能、不上报统计，保持离线

## 数据安全

- App 端日记存在应用私有目录，**卸载即删**
- 网页端存在浏览器 IndexedDB，**清浏览器数据即删**
- 两端都支持导出备份文件（App 端 `diary_backup_YYYYMMDD.json`；网页端可导出内嵌数据的 HTML）
- **换手机 / 重装前，第一件事是导出备份**
