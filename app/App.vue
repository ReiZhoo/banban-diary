<script>
import { ensureReady } from './common/store.js'
import { getThemeId, applyTheme } from './common/themes.js'

export default {
  globalData: {
    migration: null
  },
  onLaunch() {
    // 启动时应用上次选的主题（只设导航栏；页面底色由 CSS 变量负责）
    applyTheme(getThemeId())

    // 手绘风字体（离线内嵌）。App 端 /static 根路径无效，必须换算成本地绝对路径
    let src = 'url("/static/ZCOOLKuaiLe-Regular.ttf")'
    // eslint-disable-next-line
    if (typeof plus !== 'undefined') {
      try {
        // eslint-disable-next-line
        let local = plus.io.convertLocalFileSystemURL('_www/static/ZCOOLKuaiLe-Regular.ttf')
        if (local && local.indexOf('file://') !== 0) local = 'file://' + local
        src = 'url("' + local + '")'
      } catch (e) {}
    }
    uni.loadFontFace({
      family: 'KuaiLe',
      source: src,
      success() { console.log('手写字体加载成功') },
      fail() { console.log('字体加载失败，回退楷体') }
    })

    // 启动即做旧数据迁移（幂等）；页面通过 ensureReady() 等同一个 Promise
    ensureReady().then((res) => {
      this.globalData.migration = res
      if (res && !res.ok) {
        try {
          uni.showModal({
            title: '旧日记迁移失败',
            content: '旧数据仍原样保留，没有被删除。可以点「重试」，或在设置页导出旧数据后重装。' + (res.error ? '\n' + res.error : ''),
            showCancel: false
          })
        } catch (e) {}
      }
    }).catch(() => {})

    const notify = require('./common/notify.js')
    notify.refreshReminders()
  },
  onShow() {},
  onHide() {},
  onError(err) {
    // 出错时把原因显示出来，避免只给一片空白
    try {
      uni.showModal({ title: '页面出错了', content: String(err || '未知错误').slice(0, 300), showCancel: false })
    } catch (e) {}
    console.error('APP ERROR:', err)
  },
}
</script>

<style>
/* 全局手绘风：颜色全部走主题变量（var(--x, 默认原木色)），页面根节点绑定 themeStyle */
@font-face {
  font-family: 'KuaiLe';
  /* App 端 /static 根路径在真机上无效；用 ~@ 别名指向会被构建系统处理的目录 */
  src: url('~@/common/fonts/ZCOOLKuaiLe-Regular.ttf') format('truetype');
  font-weight: normal;
}
page, view, text, textarea, input, button {
  box-sizing: border-box;
  font-family: 'KuaiLe', 'KaiTi', 'STKaiti', '楷体', serif;
}
page {
  background-color: var(--bg, #FDF9F0);
  color: var(--ink, #6B4F3F);
  font-size: 30rpx;
}
/* 纸张横线纹理 */
.paper-lines {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 0;
  background-image: repeating-linear-gradient(to bottom, transparent 0 62rpx, var(--paper-line, rgba(210,188,150,0.12)) 62rpx 64rpx);
}
.page-root { position: relative; min-height: 100vh; background-color: var(--bg, #FDF9F0); }
.screen { position: relative; z-index: 1; }
/* 卡片上的胶带贴纸（与 HTML 版一致） */
.tape {
  position: absolute; top: -14rpx; left: 50%; transform: translateX(-50%) rotate(-3deg);
  width: 128rpx; height: 34rpx;
  background-color: var(--tape, rgba(224,154,102,0.3));
  border: 2rpx solid var(--tape, rgba(224,154,102,0.45));
}
.tape-green {
  background-color: rgba(165,180,148,0.3);
  border-color: rgba(165,180,148,0.45);
  transform: translateX(-50%) rotate(2.5deg);
}
/* 角落涂鸦点缀（与 HTML 版一致） */
.doodle { position: absolute; color: var(--muted, #D2BC96); z-index: 2; }
.doodle-star { top: 8rpx; right: 20rpx; font-size: 44rpx; transform: rotate(12deg); }
.doodle-heart { bottom: 200rpx; right: 36rpx; font-size: 40rpx; transform: rotate(-8deg); }
.doodle-flower { bottom: 120rpx; left: 40rpx; font-size: 42rpx; transform: rotate(10deg); }
.doodle-spiral { top: 42%; left: 12rpx; font-size: 44rpx; transform: rotate(-15deg); }
.paper-card {
  position: relative;
  background-color: var(--card, #FFF7DE);
  border: 3rpx solid var(--line, rgba(210, 188, 150, 0.7));
  border-radius: 30rpx 10rpx 28rpx 12rpx / 12rpx 28rpx 10rpx 30rpx;
  padding: 24rpx;
  margin: 20rpx 0;
}
.btn-hand {
  border: 3rpx solid var(--primary, #9A6B45);
  border-radius: 30rpx 10rpx 28rpx 12rpx / 12rpx 28rpx 10rpx 30rpx;
  color: var(--primary, #9A6B45);
  background-color: transparent;
  font-size: 30rpx;
  padding: 18rpx 0;
  text-align: center;
}
.btn-hand-primary {
  background-color: var(--primary, #9A6B45);
  color: var(--primary-ink, #FDF9F0);
}
.btn-hand-danger {
  border-color: var(--danger, #C0654A);
  color: var(--danger, #C0654A);
}
.muted { color: var(--muted, #D2BC96); font-size: 26rpx; }
.press { transform: scale(0.97) rotate(0.5deg); }

/* ===================== 主题设计风格 =====================
   每套主题带 style.id：classic / sticker / minimal / vintage，
   通过页面根节点的 style-* class 覆盖卡片、弹窗、手绘装饰的形态（不是颜色）。 */
/* 贴纸风：大圆角、柔和、圆标签 */
.style-sticker .paper-card { border-radius: 32rpx; }
.style-sticker .btn-hand { border-radius: 24rpx; }
.style-sticker .card-ticket,
.style-sticker .card-receipt,
.style-sticker .card-player,
.style-sticker .card-bookmark,
.style-sticker .card-menu,
.style-sticker .card-route,
.style-sticker .card-drink,
.style-sticker .card-pet { border-radius: 30rpx; }
.style-sticker .ui-dialog,
.style-sticker .tp-card,
.style-sticker .dt-card,
.style-sticker .dialog { border-radius: 34rpx; }
.style-sticker .ui-btn { border-radius: 24rpx; }
.style-sticker .ui-sheet { border-radius: 34rpx 34rpx 0 0; }
.style-sticker .ui-toast { border-radius: 28rpx; }

/* 糖果贴纸：模切白边 + 波点纸 + 更圆的手绘角（粉蓝紫贴纸簿） */
.style-candy .paper-card {
  border-radius: 36rpx 16rpx 34rpx 18rpx / 18rpx 34rpx 16rpx 36rpx;
  box-shadow: 0 0 0 8rpx var(--card-soft, #FFFEFB), 5rpx 8rpx 0 rgba(89, 72, 89, 0.07);
  background-image: radial-gradient(circle, rgba(150, 116, 150, 0.10) 0 1.5rpx, transparent 2.5rpx);
  background-size: 22rpx 22rpx;
}
.style-candy .btn-hand { border-radius: 30rpx 12rpx 28rpx 14rpx / 14rpx 28rpx 12rpx 30rpx; }
.style-candy .card-ticket,
.style-candy .card-receipt,
.style-candy .card-player,
.style-candy .card-bookmark,
.style-candy .card-menu,
.style-candy .card-route,
.style-candy .card-drink,
.style-candy .card-pet {
  border-radius: 32rpx 14rpx 30rpx 16rpx / 16rpx 30rpx 14rpx 32rpx;
  box-shadow: 0 0 0 6rpx var(--card-soft, #FFFEFB);
}
.style-candy .ui-dialog,
.style-candy .tp-card,
.style-candy .dt-card,
.style-candy .dialog {
  border-radius: 40rpx 18rpx 38rpx 20rpx / 20rpx 38rpx 18rpx 40rpx;
  box-shadow: 0 0 0 8rpx var(--card-soft, #FFFEFB), 0 14rpx 30rpx rgba(74, 56, 78, 0.18);
}
.style-candy .ui-btn { border-radius: 26rpx 10rpx 24rpx 12rpx / 12rpx 24rpx 10rpx 26rpx; }
.style-candy .ui-sheet { border-radius: 40rpx 40rpx 0 0; }
.style-candy .ui-toast { border-radius: 30rpx 12rpx 28rpx 14rpx / 14rpx 28rpx 12rpx 30rpx; }

/* 手账：深墨棕手抖线 + 错位双描边 + 细颗粒纸纹（对齐 docs/ui-v1 设计稿） */
.style-sketchbook .paper-lines {
  background-image:
    radial-gradient(circle, var(--paper-line, rgba(227,217,207,0.16)) 0 1rpx, transparent 1.8rpx),
    repeating-linear-gradient(to bottom, transparent 0 62rpx, var(--paper-line, rgba(227,217,207,0.16)) 62rpx 64rpx);
  background-size: 38rpx 38rpx, auto;
}
.style-sketchbook .paper-card {
  border-radius: 30rpx 12rpx 28rpx 14rpx / 14rpx 28rpx 12rpx 30rpx;
  box-shadow: 0 0 0 6rpx var(--card-soft, #FFFEFB), 4rpx 5rpx 0 0 var(--line, #6B5A5E), 7rpx 12rpx 0 rgba(107, 90, 94, 0.10);
  background-image: radial-gradient(circle, var(--paper-line, rgba(227,217,207,0.16)) 0 1rpx, transparent 1.8rpx);
  background-size: 38rpx 38rpx;
}
.style-sketchbook .paper-card::after {
  content: '';
  position: absolute;
  left: 4rpx; right: -4rpx; top: 3rpx; bottom: -3rpx;
  border: 2rpx solid var(--line, #6B5A5E);
  border-radius: 26rpx 14rpx 30rpx 11rpx / 12rpx 30rpx 14rpx 26rpx;
  transform: rotate(0.6deg);
  opacity: 0.55;
  pointer-events: none;
}
.style-sketchbook .btn-hand,
.style-sketchbook .ui-btn {
  border-radius: 26rpx 10rpx 24rpx 12rpx / 12rpx 24rpx 10rpx 26rpx;
  box-shadow: 3rpx 3rpx 0 0 var(--line, #6B5A5E);
}
.style-sketchbook .card-ticket,
.style-sketchbook .card-receipt,
.style-sketchbook .card-player,
.style-sketchbook .card-bookmark,
.style-sketchbook .card-menu,
.style-sketchbook .card-route,
.style-sketchbook .card-drink,
.style-sketchbook .card-pet {
  border-radius: 30rpx 13rpx 28rpx 15rpx / 15rpx 28rpx 13rpx 30rpx;
  box-shadow: 0 0 0 6rpx var(--card-soft, #FFFEFB), 3rpx 4rpx 0 0 var(--line, #6B5A5E);
}
.style-sketchbook .ui-dialog,
.style-sketchbook .tp-card,
.style-sketchbook .dt-card,
.style-sketchbook .dialog {
  border-radius: 34rpx 14rpx 32rpx 16rpx / 16rpx 32rpx 14rpx 34rpx;
  box-shadow: 0 0 0 6rpx var(--card-soft, #FFFEFB), 4rpx 5rpx 0 0 var(--line, #6B5A5E), 0 16rpx 30rpx rgba(107, 90, 94, 0.18);
}
.style-sketchbook .ui-sheet { border-radius: 36rpx 36rpx 0 0; border-top-width: 4rpx; }
.style-sketchbook .ui-toast { border-radius: 24rpx 9rpx 22rpx 11rpx / 11rpx 22rpx 9rpx 24rpx; }

/* 极简线框：直角/细边、去掉胶带涂鸦、弹窗也方正 */
.style-minimal .paper-card { border-radius: 6rpx; border-width: 2rpx; }
.style-minimal .card-ticket,
.style-minimal .card-receipt,
.style-minimal .card-player,
.style-minimal .card-bookmark,
.style-minimal .card-menu,
.style-minimal .card-route,
.style-minimal .card-drink,
.style-minimal .card-pet { border-radius: 6rpx; border-width: 2rpx; }
.style-minimal .btn-hand { border-radius: 4rpx; border-width: 2rpx; }
.style-minimal .ui-dialog,
.style-minimal .tp-card,
.style-minimal .dt-card,
.style-minimal .dialog { border-radius: 8rpx; border-width: 2rpx; box-shadow: none; }
.style-minimal .ui-btn { border-radius: 4rpx; border-width: 2rpx; }
.style-minimal .ui-sheet { border-radius: 0; border-top-width: 2rpx; }
.style-minimal .ui-toast { border-radius: 4rpx; }
.style-minimal .ui-loading { border-radius: 8rpx; }
.style-minimal .tape,
.style-minimal .doodle,
.style-minimal .nbc-doodle,
.style-minimal .nbc-sticker,
.style-minimal .nbc-charm { display: none; }

/* 复古老账：双线框、稍大圆角、保留胶带 */
.style-vintage .paper-card { border-style: double; border-width: 6rpx; border-radius: 18rpx; }
.style-vintage .card-ticket,
.style-vintage .card-receipt,
.style-vintage .card-player,
.style-vintage .card-bookmark,
.style-vintage .card-menu,
.style-vintage .card-route,
.style-vintage .card-drink,
.style-vintage .card-pet { border-style: double; border-width: 5rpx; border-radius: 16rpx; }
.style-vintage .btn-hand { border-style: double; border-width: 5rpx; border-radius: 14rpx; }
.style-vintage .ui-dialog,
.style-vintage .tp-card,
.style-vintage .dt-card,
.style-vintage .dialog { border-style: double; border-width: 6rpx; border-radius: 18rpx; }
.style-vintage .ui-btn { border-style: double; border-width: 5rpx; border-radius: 14rpx; }
.style-vintage .ui-sheet { border-top-style: double; border-top-width: 6rpx; }
.style-vintage .ui-toast { border: 3rpx double rgba(255, 247, 222, 0.6); }
.page-root .ui-dialog, .page-root .ui-sheet,
.page-root .dialog, .page-root .tp-card,
.page-root .dt-card, .page-root .picker { background-color: var(--dialog-bg, #FDF9F0); }


/* 纯净模式：隐藏胶带、涂鸦、封面挂饰等装饰图案 */
.tape,
.doodle,
.doodle-heart,
.nbc-doodle,
.nbc-charm,
.nbc-sticker,
.jv-spark,
.jv-cat,
.jv-tape,
.journal-head-line { display: none !important; }

/* build-css-refresh */
/* 记录卡片长文本省略：最多 4 行，超出显示省略号 */
.card-diary .bv-text,
.card-receipt .bv-text,
.card-ticket .bv-text,
.card-bookmark .bv-text,
.card-book .bv-text,
.card-player .bv-text,
.card-pet .bv-text,
.card-menu .bv-text,
.card-drink .bv-text,
.card-note .bv-text,
.card-generic .bv-text {
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
}
.card-diary .bv-line,
.card-receipt .bv-line,
.card-ticket .bv-line,
.card-bookmark .bv-line,
.card-book .bv-line,
.card-player .bv-line,
.card-pet .bv-line,
.card-menu .bv-line,
.card-drink .bv-line,
.card-note .bv-line,
.card-generic .bv-line { overflow: hidden; word-break: break-word; }
</style>
