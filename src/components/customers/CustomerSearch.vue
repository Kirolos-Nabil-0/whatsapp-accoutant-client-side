<template>
  <ion-toolbar class="search-toolbar">
    <ion-searchbar
      :value="search"
      :debounce="300"
      :animated="true"
      placeholder="البحث عن عميل..."
      show-clear-button="focus"
      inputmode="text"
      enterkeyhint="search"
      class="wa-searchbar"
      aria-label="البحث"
      @ionInput="$emit('update:search', $event.detail.value || '')"
    />
  </ion-toolbar>
  <ion-toolbar class="segment-toolbar">
    <ion-segment :value="filter" mode="ios" :scrollable="true" @ionChange="$emit('update:filter', String($event.detail.value ?? 'all'))">
      <ion-segment-button value="all">
        <ion-label>الكل ({{ counts.all }})</ion-label>
      </ion-segment-button>
      <ion-segment-button value="debit">
        <ion-label>عليهم ({{ counts.debit }})</ion-label>
      </ion-segment-button>
      <ion-segment-button value="credit">
        <ion-label>لهم ({{ counts.credit }})</ion-label>
      </ion-segment-button>
      <ion-segment-button value="even">
        <ion-label>متساوي ({{ counts.even }})</ion-label>
      </ion-segment-button>
    </ion-segment>
  </ion-toolbar>
</template>

<script setup lang="ts">
import { IonToolbar, IonSearchbar, IonSegment, IonSegmentButton, IonLabel } from '@ionic/vue'

defineProps<{
  search: string
  filter: 'all' | 'debit' | 'credit' | 'even'
  counts: { all: number; debit: number; credit: number; even: number }
}>()

defineEmits<{
  'update:search': [value: string]
  'update:filter': [value: string]
}>()
</script>

<style scoped>
.search-toolbar {
  --background: var(--wa-background);
  --padding-start: 0;
  --padding-end: 0;
  --min-height: auto;
}

.segment-toolbar {
  --background: var(--wa-background);
  --padding-start: var(--wa-space-4);
  --padding-end: var(--wa-space-4);
  --min-height: auto;
  padding-bottom: var(--wa-space-2);
}

.wa-searchbar {
  --background: var(--wa-surface);
  --border-radius: var(--wa-radius-md);
  --box-shadow: var(--wa-shadow-sm);
  --placeholder-color: var(--wa-text-tertiary);
  --icon-color: var(--wa-text-tertiary);
  --clear-button-color: var(--wa-text-secondary);
  padding: var(--wa-space-2) var(--wa-space-4);
}

ion-segment {
  --background: var(--wa-surface-secondary);
  border-radius: var(--wa-radius-md);
  padding: var(--wa-space-1);
}

ion-segment-button {
  --border-radius: var(--wa-radius-sm);
  --indicator-color: var(--wa-surface);
  --indicator-box-shadow: var(--wa-shadow-sm);
  --color: var(--wa-text-secondary);
  --color-checked: var(--wa-text-primary);
  font-weight: var(--wa-font-semibold);
  font-size: var(--wa-text-sm);
  min-height: 36px;
}
</style>
