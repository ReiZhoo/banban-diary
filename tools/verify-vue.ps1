# 编译前静态校验（不依赖 Node / npm）
#
# 用法（在仓库根目录）:
#   powershell -ExecutionPolicy Bypass -File .\tools\verify-vue.ps1
#
# 拦住 AGENTS.md 里记过的几类"编译能过但真机白屏"的坑：
#   1. <template> 有多个根元素      -> App 端整页空白
#   2. 标签没配对 / 写错标签名      -> 编译失败
#   3. 用了 div / span 等 H5 标签   -> App 端不渲染
#   4. script 里出现字面 </script>  -> 文件被提前截断
#   5. pages.json 里的页面没有对应 .vue
#   6. @/ 别名 import 指向不存在的文件
#   7. 两份字体缺一份               -> 部分场景字体回退楷体
#   8. 11 类卡片 / 基础组件缺失

$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path $PSScriptRoot -Parent
$app      = Join-Path $repoRoot 'app'

$script:errors = New-Object System.Collections.Generic.List[string]
$script:warns  = New-Object System.Collections.Generic.List[string]

function Add-Err($m)  { $script:errors.Add($m) }
function Add-Warn($m) { $script:warns.Add($m) }
function Rel($p) { $p.Replace($repoRoot, '').TrimStart('\', '/') }

if (-not (Test-Path -LiteralPath $app)) {
    Write-Host "找不到 app 目录: $app" -ForegroundColor Red
    exit 1
}

# ---------------- 1. 必需文件 ----------------
$required = @(
    'App.vue', 'main.js', 'pages.json', 'manifest.json',
    'common/store.js', 'common/notify.js',
    'common/schema.js', 'common/migrate.js', 'common/blocks.js',
    'common/date.js', 'common/sort.js', 'common/search.js', 'common/util.js',
    'common/route-layout.js', 'common/card-helpers.js', 'common/card-mixin.js',
    'common/export/index.js',
    'static/ZCOOLKuaiLe-Regular.ttf',
    'common/fonts/ZCOOLKuaiLe-Regular.ttf',
    'pages/home/home.vue', 'pages/notebook/notebook.vue',
    'pages/record/record.vue', 'pages/editor/editor.vue',
    'pages/search/search.vue', 'pages/settings/settings.vue', 'pages/import/import.vue',
    'pages/selftest/selftest.vue'
)
foreach ($r in $required) {
    $p = Join-Path $app ($r -replace '/', '\')
    if (-not (Test-Path -LiteralPath $p)) { Add-Err "缺少必需文件: app/$r" }
}
if (-not (Test-Path -LiteralPath (Join-Path $repoRoot 'web\diary.html'))) {
    Add-Warn 'web/diary.html 不存在（网页版已冻结，不影响 App 编译）'
}

$components = @(
    'PromptDialog', 'RatingStars', 'BlockEditor', 'BlockView', 'ImageField',
    'MonthCalendar', 'RecordCard', 'DiaryCard', 'ReceiptCard', 'DrinkTagCard',
    'TicketCard', 'BookmarkCard', 'PlayerCard', 'MenuCard', 'PetCard',
    'RouteCard', 'NoteListCard', 'GenericCard', 'FieldControl', 'DateTimeField',
    'PairEditor', 'WeightChart', 'ExportCanvas', 'NotebookCover', 'DrinkStats',
    'AppUI', 'IconBtn', 'TimePicker', 'ToggleSwitch'
)
foreach ($c in $components) {
    $p = Join-Path $app "components\$c\$c.vue"
    if (-not (Test-Path -LiteralPath $p)) { Add-Err "缺少组件: app/components/$c/$c.vue" }
}

# ---------------- 2. JSON ----------------
function Test-Json($path) {
    if (-not (Test-Path -LiteralPath $path)) { return $null }
    try { return (Get-Content -LiteralPath $path -Raw -Encoding UTF8 | ConvertFrom-Json) }
    catch { Add-Err "$(Rel $path) JSON 解析失败: $($_.Exception.Message)"; return $null }
}

# JSON 文件不能带 UTF-8 BOM：HBuilderX 的 manifest 解析器会报 "Unexpected token"
foreach ($jf in 'pages.json', 'manifest.json') {
    $jp = Join-Path $app $jf
    if (Test-Path -LiteralPath $jp) {
        $jb = [System.IO.File]::ReadAllBytes($jp)
        if ($jb.Length -ge 3 -and $jb[0] -eq 0xEF -and $jb[1] -eq 0xBB -and $jb[2] -eq 0xBF) {
            Add-Err "app/$jf 带 UTF-8 BOM，HBuilderX 云打包/真机运行会报 manifest.json 解析失败"
        }
    }
}
$pagesCfg = Test-Json (Join-Path $app 'pages.json')
$maniCfg  = Test-Json (Join-Path $app 'manifest.json')

# ---------------- 3. pages.json <-> 文件 ----------------
if ($pagesCfg) {
    if (-not $pagesCfg.pages -or $pagesCfg.pages.Count -eq 0) {
        Add-Err 'pages.json 里没有任何页面'
    } else {
        foreach ($pg in $pagesCfg.pages) {
            $vue = Join-Path $app (($pg.path -replace '/', '\') + '.vue')
            if (-not (Test-Path -LiteralPath $vue)) { Add-Err "pages.json 声明了 $($pg.path)，但找不到 app/$($pg.path).vue" }
        }
    }
}

if ($maniCfg) {
    if (-not $maniCfg.name) { Add-Warn 'manifest.json 没有 name' }
    $appid = $maniCfg.appid
    if (-not $appid) { Add-Warn 'manifest.json 的 appid 为空：云打包前要确认与旧包一致（覆盖安装的前提）' }
    $ver = $maniCfg.version
    if ($ver) {
        Write-Host "  $($maniCfg.name)  v$($ver.name) (code=$($ver.code))  appid=$appid"
        if ([int]$ver.code -lt 200) { Add-Warn "versionCode=$($ver.code) 小于 200，覆盖安装旧包时可能不生效" }
    }
}

# ---------------- 4. 逐个 .vue 检查 ----------------
$VOID   = @('img', 'input', 'br', 'hr', 'meta', 'link')
$TAG_RE = '<(/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|''[^'']*''|[^>"''])*?)(/?)>'

foreach ($f in (Get-ChildItem -LiteralPath $app -Recurse -Filter '*.vue' -File)) {
    $name = Rel $f.FullName
    $raw  = [System.IO.File]::ReadAllText($f.FullName)

    # 4.1 template / script
    $mTpl = [regex]::Match($raw, '(?s)<template[^>]*>(.*)</template>\s*(?=<script|<style|$)')
    if (-not $mTpl.Success) {
        $mTpl = [regex]::Match($raw, '(?s)^\s*<template[^>]*>(.*)</template>')
    }
    if (-not $mTpl.Success) {
        # App.vue 合法地没有 <template>
        if ($f.Name -eq 'App.vue') { continue }
        Add-Err "$name 找不到 <template> 块"
        continue
    }
    $tpl = $mTpl.Groups[1].Value

    if ($raw -notmatch '(?s)<script[^>]*>.*?</script>') { Add-Err "$name 找不到 <script> 块" }

    # 4.2 script 里的字面 </script>
    $mScr = [regex]::Match($raw, '(?s)<script[^>]*>(.*?)</script>')
    if ($mScr.Success) {
        $body = $mScr.Groups[1].Value
        if ($body -match '</script') { Add-Err "$name 的 script 里出现了字面 </script>，会截断文件" }
        if ($body -match '\.replaceAll\(') { Add-Warn "$name 用了 String.replaceAll（部分安卓内核不支持）" }
    }

    # 4.3 根元素与标签配对
    $clean = [regex]::Replace($tpl, '(?s)<!--.*?-->', '')
    $stack = New-Object System.Collections.Generic.List[string]
    $roots = 0
    foreach ($m in [regex]::Matches($clean, $TAG_RE)) {
        $closing = ($m.Groups[1].Value -eq '/')
        $tag     = $m.Groups[2].Value.ToLower()
        $selfCl  = ($m.Groups[4].Value -eq '/')

        if ($closing) {
            if ($stack.Count -eq 0) { Add-Err "$name 多余的闭合标签 </$tag>" }
            elseif ($stack[$stack.Count - 1] -ne $tag) {
                Add-Err "$name 标签不匹配：期望 </$($stack[$stack.Count - 1])>，实际 </$tag>"
                $stack.RemoveAt($stack.Count - 1)
            } else { $stack.RemoveAt($stack.Count - 1) }
            continue
        }

        if ($stack.Count -eq 0) { $roots++ }
        if ($stack.Count -eq 0 -and $tag -in @('div', 'span', 'p', 'a', 'ul', 'li')) {
            Add-Err "$name 根元素用了 H5 标签 <$tag>，App 端不渲染（要用 <view>/<text>）"
        }
        if (-not $selfCl -and -not ($tag -in $VOID)) { $stack.Add($tag) }
    }
    if ($stack.Count -gt 0) { Add-Err "$name 有未闭合的标签: $($stack -join ', ')" }
    if ($roots -eq 0) { Add-Err "$name 的 template 是空的" }
    if ($roots -gt 1) { Add-Err "$name 有 $roots 个根元素（Vue2 只允许 1 个，否则真机白屏）" }
}

# ---------------- 5. @/ 别名导入 ----------------
$IMPORT_RE = 'from\s+[''"](@/[^''"]+)[''"]|require\(\s*[''"](\./[^''"]+|@/[^''"]+)[''"]\s*\)'

foreach ($f in (Get-ChildItem -LiteralPath $app -Recurse -File | Where-Object { $_.Extension -in '.vue', '.js' })) {
    $raw = [System.IO.File]::ReadAllText($f.FullName)
    foreach ($m in [regex]::Matches($raw, $IMPORT_RE)) {
        $spec = if ($m.Groups[1].Success) { $m.Groups[1].Value } else { $m.Groups[2].Value }
        if ($spec.StartsWith('@/')) {
            $target = Join-Path $app ($spec.Substring(2) -replace '/', '\')
        } else {
            $target = Join-Path $f.DirectoryName ($spec -replace '/', '\')
        }
        if (-not (Test-Path -LiteralPath $target)) { Add-Err "$(Rel $f.FullName) 导入了不存在的文件: $spec" }
    }
}

# ---------------- 汇总 ----------------
Write-Host ''
Write-Host '======== 校验结果 ========'
if ($script:errors.Count -eq 0) {
    Write-Host '  [PASS] 没有发现阻断性问题' -ForegroundColor Green
} else {
    Write-Host "  [FAIL] $($script:errors.Count) 个问题:" -ForegroundColor Red
    $script:errors | ForEach-Object { Write-Host "    - $_" -ForegroundColor Red }
}
if ($script:warns.Count -gt 0) {
    Write-Host ''
    Write-Host "  提示（$($script:warns.Count)）:"
    $script:warns | ForEach-Object { Write-Host "    - $_" -ForegroundColor Yellow }
}
if ($script:errors.Count -gt 0) { exit 1 }
