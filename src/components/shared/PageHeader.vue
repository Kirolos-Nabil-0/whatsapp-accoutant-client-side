<template>
  <ion-header class="ion-no-border">
    <ion-toolbar class="wa-toolbar">
      <ion-buttons v-if="showBackButton" slot="start">
        <ion-back-button :default-href="backHref" text="" />
      </ion-buttons>
      <ion-title class="wa-title">{{ title }}</ion-title>
      <ion-buttons slot="end">
        <slot name="end-buttons" />
      </ion-buttons>
    </ion-toolbar>
  </ion-header>
</template>

<script setup lang="ts">
import { IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton } from '@ionic/vue'

withDefaults(defineProps<{
  title: string
  showBackButton?: boolean
  backHref?: string
}>(), { showBackButton: false, backHref: '/dashboard' })
</script>

<style scoped>
.wa-toolbar {
  --background: var(--wa-primary);
  --color: var(--wa-primary-contrast);
  --min-height: 56px;
}

.wa-title {
  font-weight: var(--wa-font-bold);
  font-size: var(--wa-text-lg);
  letter-spacing: -0.2px;
}

ion-back-button {
  --color: var(--wa-primary-contrast);
}

@media (min-width: 768px) {
  .wa-toolbar { --min-height: 64px; }
}
</style>
