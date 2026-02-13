<template>
  <ion-tabs>
    <ion-router-outlet />
    <ion-tab-bar slot="bottom" class="wa-tab-bar">
      <ion-tab-button tab="dashboard" href="/dashboard">
        <ion-icon :icon="homeOutline" />
        <ion-label>الرئيسية</ion-label>
      </ion-tab-button>
      <ion-tab-button tab="customers" href="/customers">
        <ion-icon :icon="peopleOutline" />
        <ion-label>العملاء</ion-label>
      </ion-tab-button>
      <ion-tab-button tab="transactions" href="/transactions">
        <ion-icon :icon="receiptOutline" />
        <ion-label>المعاملات</ion-label>
      </ion-tab-button>
      <ion-tab-button tab="settings" href="/settings">
        <ion-icon :icon="settingsOutline" />
        <ion-label>الإعدادات</ion-label>
      </ion-tab-button>
    </ion-tab-bar>
  </ion-tabs>
</template>

<script setup lang="ts">
import {
  IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel, IonRouterOutlet
} from '@ionic/vue'
import { homeOutline, peopleOutline, receiptOutline, settingsOutline } from 'ionicons/icons'
</script>

<style scoped>
.wa-tab-bar {
  --background: var(--wa-surface);
  --border: 1px solid var(--wa-border-light);
  --color: var(--wa-text-tertiary);
  --color-selected: var(--wa-primary);
  height: 56px;
  box-shadow: 0 -1px 8px rgba(0, 0, 0, 0.04);
}
.wa-tab-bar ion-tab-button {
  font-size: var(--wa-text-xs);
  font-weight: var(--wa-font-medium);
}
.wa-tab-bar ion-tab-button.tab-selected {
  font-weight: var(--wa-font-semibold);
}
.wa-tab-bar ion-icon { font-size: 22px; }
</style>
