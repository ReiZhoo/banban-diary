<template>
  <view class="record-card">
    <diary-card v-if="type === 'diary'" :record="record" :notebook="notebook" :mode="mode" :tape-index="tapeIndex"></diary-card>
    <receipt-card v-else-if="type === 'shopping'" :record="record" :notebook="notebook" :mode="mode"></receipt-card>
    <drink-tag-card v-else-if="type === 'drink'" :record="record" :notebook="notebook" :mode="mode"></drink-tag-card>
    <ticket-card v-else-if="type === 'review' && kind === 'film'" :record="record" :notebook="notebook" :mode="mode"></ticket-card>
    <book-spread-card v-else-if="type === 'review' && kind === 'book'" :record="record" :notebook="notebook" :mode="mode"></book-spread-card>
    <player-card v-else-if="type === 'review'" :record="record" :notebook="notebook" :mode="mode"></player-card>
    <pet-card v-else-if="type === 'pet'" :record="record" :notebook="notebook" :mode="mode"></pet-card>
    <route-card v-else-if="type === 'travel'" :record="record" :notebook="notebook" :mode="mode"></route-card>
    <menu-card v-else-if="type === 'recipe'" :record="record" :notebook="notebook" :mode="mode"></menu-card>
    <note-list-card v-else-if="type === 'todo'" :record="record" :notebook="notebook" :mode="mode" @toggle="$emit('toggle', $event)"></note-list-card>
    <generic-card v-else :record="record" :notebook="notebook" :mode="mode"></generic-card>
  </view>
</template>

<script>
import { getType } from '@/common/schema.js'

import DiaryCard from '@/components/DiaryCard/DiaryCard.vue'
import ReceiptCard from '@/components/ReceiptCard/ReceiptCard.vue'
import DrinkTagCard from '@/components/DrinkTagCard/DrinkTagCard.vue'
import TicketCard from '@/components/TicketCard/TicketCard.vue'
import BookSpreadCard from '@/components/BookSpreadCard/BookSpreadCard.vue'
import PlayerCard from '@/components/PlayerCard/PlayerCard.vue'
import MenuCard from '@/components/MenuCard/MenuCard.vue'
import PetCard from '@/components/PetCard/PetCard.vue'
import RouteCard from '@/components/RouteCard/RouteCard.vue'
import GenericCard from '@/components/GenericCard/GenericCard.vue'
import NoteListCard from '@/components/NoteListCard/NoteListCard.vue'

export default {
  components: { DiaryCard, ReceiptCard, DrinkTagCard, TicketCard, BookSpreadCard, PlayerCard, MenuCard, PetCard, RouteCard, GenericCard, NoteListCard },
  name: 'RecordCard',
  props: {
    record: { type: Object, default: function () { return {} } },
    notebook: { type: Object, default: function () { return {} } },
    mode: { type: String, default: 'full' },
    tapeIndex: { type: Number, default: -1 }
  },
  computed: {
    type() {
      return getType(this.notebook && this.notebook.type).key
    },
    kind() {
      const d = (this.record && this.record.data) || {}
      if (d.subtype) return d.subtype
      if (this.notebook && this.notebook.kind) return this.notebook.kind
      return 'film'
    }
  }
}
</script>

<style>
.record-card { width: 100%; }
</style>
