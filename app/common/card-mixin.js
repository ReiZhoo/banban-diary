// 卡片组件共用：props 与渲染小工具
import * as H from './card-helpers.js'

export default {
  props: {
    record: { type: Object, default: function () { return {} } },
    notebook: { type: Object, default: function () { return {} } },
    mode: { type: String, default: 'full' }
  },
  computed: {
    d() {
      return (this.record && this.record.data) || {}
    },
    thumb() {
      return this.mode === 'thumb'
    }
  },
  methods: {
    hasText: H.hasText,
    hasBlocks: H.hasBlocks,
    moneyText: H.moneyText,
    numberText: H.numberText,
    dayText: H.dayText,
    shortDayText: H.shortDayText,
    timeText: H.timeText,
    fullTimeText: H.fullTimeText,
    weekdayText: H.weekdayText,
    mergedOption: H.mergedOption,
    ratingOf: H.ratingOf,
    boolText: H.boolText,
    countOf: H.countOf
  }
}
