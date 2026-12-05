// 本子封面的画风配置：每种本子一套配色 + 一种装帧（线圈 / 绑带 / 胶带 / 索引贴）。
// 首页书架、新建本子的类型选择都读这里，保证两处画风一致。

import { resolveTypeKey, getType } from './schema.js'

const BASE = {
  paper: '#FFFDF6',
  page: '#FFFDF4',
  pageEdge: '#E8DCC6'
}

export const COVERS = {
  diary: {
    bg: '#EAF4CF', ink: '#6F8C4C', mark: '记',
    tape: 'rgba(242,160,168,0.55)', label: '#F6C9CE', labelInk: '#8C5A63',
    deco: 'spiral', charm: '♡', doodle: '✿', sticker: '✎'
  },
  shopping: {
    bg: '#C79A6B', ink: '#FFF6E4', mark: '购',
    tape: 'rgba(255,255,255,0.35)', label: '#FFF9EC', labelInk: '#8C6440',
    deco: 'strap', charm: '★', doodle: '❍', sticker: '¥'
  },
  drink: {
    bg: '#DFF3E3', ink: '#5F8F72', mark: '茶',
    tape: 'rgba(255,255,255,0.5)', label: '#FFF7E6', labelInk: '#7A9C7F',
    deco: 'tabs', charm: '❋', doodle: '☕', sticker: '#'
  },
  review: {
    bg: '#F3E9DA', ink: '#8A6F58', mark: '感',
    tape: 'rgba(224,154,102,0.35)', label: '#FFF9EC', labelInk: '#8A6F58',
    deco: 'tape', charm: '♪', doodle: '★', sticker: '“'
  },
  pet: {
    bg: '#FCEFD9', ink: '#C09A6B', mark: '宠',
    tape: 'rgba(165,180,148,0.45)', label: '#FFF6E0', labelInk: '#9C7A4C',
    deco: 'strap', charm: '♘', doodle: '❀', sticker: '❋'
  },
  travel: {
    bg: '#E5EFDA', ink: '#708A58', mark: '游',
    tape: 'rgba(255,255,255,0.5)', label: '#FBFDF4', labelInk: '#708A58',
    deco: 'tabs', charm: '✈', doodle: '⌂', sticker: '→'
  },
  recipe: {
    bg: '#FDF0C4', ink: '#C98A45', mark: '食',
    tape: 'rgba(224,154,102,0.4)', label: '#FFFDF2', labelInk: '#B87C3C',
    deco: 'spiral', charm: '✿', doodle: '♨', sticker: '✚'
  },
  custom: {
    bg: '#EFE6D5', ink: '#6B4F3F', mark: '自',
    tape: 'rgba(210,188,150,0.5)', label: '#FFF9EC', labelInk: '#6B4F3F',
    deco: 'tape', charm: '✦', doodle: '✎', sticker: '·'
  },
  todo: {
    bg: '#F7F1DC', ink: '#B85C42', mark: '事',
    tape: 'rgba(192,101,74,0.3)', label: '#FFFDF4', labelInk: '#B85C42',
    deco: 'clip', charm: '✓', doodle: '☑', sticker: '✓'
  }
}

// 感想本子合并后仍保留影/书/音三种画风：老本子有 kind，新本子 kind 为空用「感」
const REVIEW_COVERS = {
  film: {
    bg: '#EDEAE4', ink: '#6B5F55', mark: '影',
    tape: 'rgba(192,101,74,0.35)', label: '#FFF9EC', labelInk: '#8A5147',
    deco: 'tape', charm: '★', doodle: '▣', sticker: '▤'
  },
  book: {
    bg: '#EAF0DA', ink: '#6E8552', mark: '书',
    tape: 'rgba(165,180,148,0.45)', label: '#FBFDF4', labelInk: '#6E8552',
    deco: 'spiral', charm: '❦', doodle: '✿', sticker: '“'
  },
  music: {
    bg: '#F7E8DA', ink: '#B07A55', mark: '音',
    tape: 'rgba(255,255,255,0.55)', label: '#FFF9F0', labelInk: '#A06B49',
    deco: 'tabs', charm: '♪', doodle: '♫', sticker: '♩'
  }
}

export function coverOf(typeKey, kind) {
  const key = resolveTypeKey(typeKey)
  if (key === 'review' && kind && REVIEW_COVERS[kind]) {
    return Object.assign({}, BASE, REVIEW_COVERS[kind])
  }
  return Object.assign({}, BASE, COVERS[key] || COVERS.custom)
}

// 封面字：用户可以自己改（改本子名时一起改），最多 2 个字
export function normalizeCoverText(value) {
  const raw = typeof value === 'string' ? value : ''
  return raw.replace(/\s+/g, '').slice(0, 2)
}

export function coverOfNotebook(nb) {
  if (!nb) return Object.assign({}, BASE, COVERS.custom)
  const c = coverOf(nb.type, nb.kind)
  const text = normalizeCoverText(nb.coverText)
  if (text) c.mark = text
  return c
}

// 类型选择器里的小图标：仍用 schema 里登记的封面字，避免和封面画风重复
export function typeCover(typeKey) {
  const t = getType(typeKey)
  return t.cover
}
