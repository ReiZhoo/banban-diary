// 主题组件变体注册表：主题不只换颜色，还决定组件的视觉结构和局部排版。
// 这里只登记「变体名」，具体模板在各自组件里用 v-if / class 实现。

export const UI_VARIANTS = {
  wood:       { shelf: 'classic',    cover: 'classic',    dialog: 'classic' },
  candy:      { shelf: 'sticker',    cover: 'sticker',    dialog: 'sticker' },
  watercolor: { shelf: 'soft',       cover: 'watercolor', dialog: 'soft' },
  sketchbook: { shelf: 'journal',    cover: 'journal',    dialog: 'journal' }
}

const DEFAULT_VARIANTS = { shelf: 'classic', cover: 'classic', dialog: 'classic' }

export function variantsOf(themeId) {
  return UI_VARIANTS[themeId] || DEFAULT_VARIANTS
}

export function uiVariant(themeId, part) {
  return variantsOf(themeId)[part] || DEFAULT_VARIANTS[part]
}

// 书架列数属于局部排版，必须由变体决定；排序 FLIP 也读这个值
export function shelfCols(themeId) {
  const v = uiVariant(themeId, 'shelf')
  return v === 'journal' || v === 'soft' ? 2 : 3
}
