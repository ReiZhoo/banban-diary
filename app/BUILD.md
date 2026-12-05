# 云打包步骤（在电脑上操作，约 20 分钟）

> 目标：把 `app/` 里的 uni-app 源码打成 Android APK，装到手机上。

## 版本与证书（2.0 必读）

- `app/manifest.json`：`versionName = 2.4.17`，`versionCode = 223`，`appid = __UNI__BC148BA`。
- **DCloud 已停止「Android 公共测试证书」用于新应用**。打包时如果还选公共测试证书，会报：
  > [Error] Android公共测试证书存在安全隐患，新应用不再支持使用此证书提交打包
  必须改用「**云端证书**」（免费，按 appid 生成）或「**自有证书**」（上传自己的 .keystore）。
- 证书决定安装包签名。**同一 appid + 同一张证书 + versionCode 递增**，才能覆盖安装、数据自动保留。
- **从 2.0 起固定用同一张证书**（建议云端证书，并在 DCloud 开发者中心把证书下载保存好），以后每次只改 `versionName`/`versionCode` 再打包，就能直接覆盖升级，不再需要导入数据。
- **不要重新生成证书**：重新生成等于换签名，又得卸载重装、重新导入。

## 一次性迁移：旧版（公共测试证书）→ 2.0

旧包和新包签名不同，Android 不允许覆盖安装，必须先卸载。卸载会删掉应用目录里的旧数据，所以先导出：

1. **旧版 App**：设置 → 数据 → 导出备份文件。拿到 `diary_backup_*.json`（内容就是 `{savedAt, entries:[...]}` 或旧 `diary_data.json`）。
   - 能弹出系统分享：选「保存到文件 / 微信文件传输助手 / 网盘」拿一份；
   - 分享失败：弹窗会显示 `_doc/diary_backup_*.json` 路径，能拷出来就用；拷不出来就先把内容复制到剪贴板（用文本编辑器打开该 JSON）。
2. 卸载旧版 App。
3. 用新证书打包并安装 2.0。
4. **新 App**：设置 → 数据 → **导入旧版备份** → 「从剪贴板读取」或「从下载目录选」或手动粘贴 JSON → 开始导入。
5. 导入结果会生成一个新本子「旧版导入 YYYY-MM-DD」，回书架核对条数。

> 注意：旧版备份只含文字/字段，不含照片文件。旧照片（`_doc/images/`）会随卸载被删，无法通过 JSON 恢复；文字、日期、评分等内容不受影响。

## 一、准备 HBuilderX（一次性）

1. 从 https://www.dcloud.io/hbuilderx.html 下载 **App 开发版**（标准版不含 App 打包插件）。
2. 解压即用，无需安装。
3. 右上角头像 → 登录 DCloud 账号（免费）。

## 二、打开项目

菜单「**文件 → 导入 → 从本地目录导入**」，选择本仓库的 **`app` 目录**（不要选仓库根目录）。

## 三、确认 appid 与版本

1. 双击 `app/manifest.json` →「基础配置」确认 appid 为 `__UNI__BC148BA`。
2. 确认「应用版本名称」2.4.17、「应用版本号」205（必须比旧包大）。
3. 若 appid 提示不属于当前账号，点「重新获取」会换 appid——**换 appid 等于换应用**，旧数据无法自动继承，只能走上面的导出/导入。

## 四、云打包

1. 菜单「发行 → 原生App-云打包」。
2. 配置：
   - Android ✔
   - 打包类型：**使用云端证书**（推荐；首次按提示生成，一个 appid 一张，生成后去开发者中心下载备份）
     - 如果你有自己原来的 `.keystore`：选「使用自有证书」并上传，这样能保持原签名。
   - 其他保持默认。
3. 点「打包」，等 5~15 分钟。
4. 下载 APK 传到手机安装（允许「未知来源」）。

## 五、装好后验证

- 2.0 新装：书架默认有一个空「日记本」。
- 做过迁移：设置 → 导入旧版备份 → 导入后书架多一个「旧版导入 YYYY-MM-DD」，条数与旧版一致。
- 新建 9 类本子各一条记录，卡片样式与空字段隐藏正确。
- 导出图片（含旅行整图、待办三种范围）、全局搜索、提醒。

## 常见问题

| 现象 | 原因 | 处理 |
|---|---|---|
| 打包报「公共测试证书存在安全隐患」 | DCloud 已停用公共测试证书 | 改选云端证书或自有证书 |
| 打包提示「应用缺少相关配置」（Warning） | 应用合规配置未填 | 不上架国内应用市场可忽略；要上架需补隐私政策与权限说明 |
| 覆盖安装失败 `INSTALL_FAILED_UPDATE_INCOMPATIBLE` | 证书变了 | 保持同一张证书；已经换了就只能卸载重装 + 导出/导入 |
| 装机后整页空白 | 某个 `.vue` 有多个根元素 | 仓库根跑 `tools/verify-vue.ps1` 定位 |
| 导入提示 JSON 无效 | 备份内容不完整或不是备份文件 | 重新导出完整 JSON；确认以 `{` 开头 |
| 导入后没有照片 | 旧备份只有路径，没有图片文件 | 无法恢复；以后覆盖升级不会再丢 |
| 字体变楷体 | `static/` 或 `common/fonts/` 缺一份 ttf | 两份都要保留 |
| 顶部出现两条导航栏、标题重复且变厚 | 改了 `pages.json`（如 `navigationStyle: custom`）但热更新只同步了 `app-view.js`，设备上的 `app-config-service.js` 还是旧的 | 必须**重新运行**到手机（`运行 → 运行到手机或模拟器`）。只想抬一下设备上那一份时：`adb push app/unpackage/dist/dev/app-plus/app-config-service.js /sdcard/Android/data/io.dcloud.HBuilder/apps/HBuilder/www/app-config-service.js`，再强停并重开 App |
| 右下角新建图标看不见 / 时有时无（但点得到） | 试过三种画法都不行：① 几十 KB 的 base64 塞进 inline style 的 `background-image` → 安卓 WebView 整段 style 解析失败；② 叠加 `-webkit-mask` → 合成层随重绘丢失；③ 静态 PNG + `<image :src>` 动态绑定路径 → 图片元素在该 fixed 容器里根本不渲染（实测：容器绿底可见，容器内的 `<image>` 一张都出不来，绝对/相对路径同样失效） | **用类名 + CSS 背景图**：`<view class="fab" :class="'fab-ic-' + type">`，CSS 里写 `.fab-ic-diary { background-image: url('../../static/fab/diary.png') }`。相对路径会被 uni 的 `getUrl`（css-loader）在**编译期**转成 app-plus 正确地址，运行时不碰任何图片路径。配套 `background-size: contain` 保持比例。新增静态资源后仍要 `adb push static/fab` 到设备 `www/static/fab` |
| 改了页面逻辑（methods/computed）推 `app-view.js` 没变化 | 页面逻辑编译进 `app-service.js`，模板与样式才在 `app-view.js` | 两个文件都要 push：`app-service.js` + `app-view.js` |
