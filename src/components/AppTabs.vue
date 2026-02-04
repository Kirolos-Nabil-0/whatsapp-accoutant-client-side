<template>
  <ion-tabs>
    <ion-router-outlet />
    <ion-tab-bar slot="bottom" class="app-tab-bar">
      <ion-tab-button tab="connection" href="/connection">
        <ion-icon :icon="wifiOutline" />
        <ion-label>الاتصال</ion-label>
      </ion-tab-button>

      <ion-tab-button tab="dashboard" href="/dashboard">
        <ion-icon :icon="gridOutline" />
        <ion-label>لوحة التحكم</ion-label>
      </ion-tab-button>

      <ion-tab-button tab="messages" href="/messages">
        <ion-icon :icon="chatbubbleOutline" />
        <ion-label>رسائل</ion-label>
      </ion-tab-button>

      <ion-tab-button tab="accounting" href="/accounting">
        <ion-icon :icon="receiptOutline" />
        <ion-label>الحسابات</ion-label>
      </ion-tab-button>
    </ion-tab-bar>
  </ion-tabs>
</template>

<script setup lang="ts">
import {
  IonTabs,
  IonTabBar,
  IonTabButton,
  IonIcon,
  IonLabel,
  IonRouterOutlet
} from '@ionic/vue'
import { wifiOutline, gridOutline, chatbubbleOutline, receiptOutline } from 'ionicons/icons'
</script>

<style scoped>
.app-tab-bar {
  --background: var(--ion-color-light);
  border-top: 1px solid var(--ion-color-light-shade);
}

.app-tab-bar ion-tab-button {
  --color: var(--ion-color-medium);
  --color-selected: var(--ion-color-whatsapp);
}

.app-tab-bar ion-tab-button.tab-selected {
  --color-selected: var(--ion-color-whatsapp);
}
</style>
