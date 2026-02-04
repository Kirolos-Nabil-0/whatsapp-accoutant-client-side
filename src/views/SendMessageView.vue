<template>
  <ion-page>
    <ion-header :class="['ion-no-border', 'app-header']">
      <ion-toolbar color="whatsapp">
        <ion-buttons slot="start">
          <ion-back-button default-href="/dashboard" />
        </ion-buttons>
        <ion-title class="header-title">إرسال رسالة</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <ion-grid>
        <ion-row>
          <ion-col size="12" size-md="8" offset-md="2">
            <MessageForm />
          </ion-col>
        </ion-row>
      </ion-grid>
    </ion-content>

    <!-- Error Toast -->
    <ion-toast
      :is-open="!!messagesError"
      :message="messagesError || ''"
      duration="4000"
      color="danger"
      position="top"
      :buttons="[
        {
          text: 'حسناً',
          role: 'cancel'
        }
      ]"
      @did-dismiss="messagesStore.clearError()"
    />
  </ion-page>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonButtons,
  IonBackButton,
  IonToast
} from '@ionic/vue'
import { MessageForm } from '@/components'
import { useMessagesStore } from '@/stores/messages'

const messagesStore = useMessagesStore()
const { error: messagesError } = storeToRefs(messagesStore)
</script>

<style scoped>
.app-header {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-title {
  font-weight: 700;
  font-size: 1.1rem;
}

/* Light mode */
@media (prefers-color-scheme: light) {
  ion-content {
    --background: #f5f5f5;
  }
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  ion-content {
    --background: #121212;
  }
}
</style>
