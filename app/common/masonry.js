// 两列瀑布流分配：按顺序把每条放进当前较矮的一列，保证短卡补在空位里、
// 不会出现「一短一长一短」时第二张短卡被挤到很下面的大片空白。
export function assignColumns(list, weightOf) {
  const cols = [[], []]
  const heights = [0, 0]
  ;(list || []).forEach(function (item) {
    const idx = heights[0] <= heights[1] ? 0 : 1
    cols[idx].push(item)
    heights[idx] += Math.max(0, Number(weightOf(item)) || 0)
  })
  return cols
}
