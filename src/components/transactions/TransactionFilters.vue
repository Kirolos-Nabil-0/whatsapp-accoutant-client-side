<template>
  <ion-toolbar class="filter-toolbar">
    <div class="filter-chips" slot="start">
      <ion-chip
        v-for="chip in typeChips"
        :key="chip.value"
        :outline="!types.includes(chip.value)"
        :class="{ 'chip-active': types.includes(chip.value) }"
        :style="types.includes(chip.value) ? { '--background': chip.bg, '--color': chip.color, 'border-color': chip.color } : {}"
        @click="toggleType(chip.value)"
      >
        <ion-label>{{ chip.label }}</ion-label>
      </ion-chip>
    </div>
    <ion-select
      slot="end"
      :value="dateRange"
      interface="action-sheet"
      placeholder="الفترة"
      cancel-text="إلغاء"
      class="date-select"
      @ionChange="$emit('update:dateRange', $event.detail.value)"
    >
      <ion-select-option value="all">الكل</ion-select-option>
      <ion-select-option value="today">اليوم</ion-select-option>
      <ion-select-option value="week">هذا الأسبوع</ion-select-option>
      <ion-select-option value="month">هذا الشهر</ion-select-option>
    </ion-select>
  </ion-toolbar>
</template>

<script setup lang="ts">
import { IonToolbar, IonChip, IonLabel, IonSelect, IonSelectOption } from '@ionic/vue'
import type { TransactionType } from '@/types'

const props = defineProps<{
  types: TransactionType[]
  dateRange: 'all' | 'today' | 'week' | 'month'
}>()

const emit = defineEmits<{
  'update:types': [value: TransactionType[]]
  'update:dateRange': [value: string]
}>()

const typeChips = [
  { value: 'DEBIT' as TransactionType, label: 'عليه', color: 'var(--wa-danger)', bg: 'var(--wa-danger-bg)' },
  { value: 'CREDIT' as TransactionType, label: 'له', color: 'var(--wa-success)', bg: 'var(--wa-success-bg)' },
  { value: 'PAYMENT_IN' as TransactionType, label: 'تم دفع', color: 'var(--wa-info)', bg: 'var(--wa-info-bg)' },
  { value: 'PAYMENT_OUT' as TransactionType, label: 'تم تحويل', color: 'var(--wa-warning)', bg: 'var(--wa-warning-bg)' }
]

function toggleType(type: TransactionType) {
  const current = [...props.types]
  const idx = current.indexOf(type)
  if (idx >= 0) {
    current.splice(idx, 1)
  } else {
    current.push(type)
  }
  emit('update:types', current)
}
</script>

<style scoped>
.filter-toolbar {
  --background: var(--wa-background);
  --padding-start: var(--wa-space-3);
  --padding-end: var(--wa-space-3);
  --min-height: 48px;
  position: sticky;
  top: 0;
  z-index: 200;
}

.filter-chips {
  display: flex;
  gap: var(--wa-space-1);
  overflow-x: auto;
  scrollbar-width: none;
}

.filter-chips::-webkit-scrollbar { display: none; }

ion-chip {
  --background: var(--wa-surface);
  --color: var(--wa-text-secondary);
  font-size: var(--wa-text-sm);
  font-weight: var(--wa-font-medium);
  height: 32px;
  white-space: nowrap;
}

ion-chip.chip-active {
  border-width: 1.5px;
  border-style: solid;
}

.date-select {
  --background: var(--wa-surface);
  --border-radius: var(--wa-radius-sm);
  --padding-start: var(--wa-space-3);
  --padding-end: var(--wa-space-2);
  font-size: var(--wa-text-sm);
  min-width: 80px;
  max-width: 120px;
}
</style>
