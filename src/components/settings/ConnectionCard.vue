<template>
  <ion-card class="connection-card">
    <!-- Connected State -->
    <template v-if="connectionStore.isConnected">
      <ion-card-header>
        <StatusBadge status="connected" :show-label="true" size="md" />
      </ion-card-header>
      <ion-card-content>
        <div class="account-info">
          <AvatarInitial
            :name="connectionStore.infoPushname || null"
            :phone="connectionStore.infoJid || '0'"
            size="lg"
          />
          <ion-text>
            <h3 class="account-name">{{ connectionStore.infoPushname || 'حساب واتساب' }}</h3>
          </ion-text>
          <ion-note v-if="connectionStore.infoJid" class="account-jid" dir="ltr">
            {{ connectionStore.infoJid }}
          </ion-note>
        </div>
        <ion-button expand="block" fill="outline" color="danger" @click="handleLogout">
          <ion-icon slot="start" :icon="logOutOutline" />
          تسجيل الخروج
        </ion-button>
      </ion-card-content>
    </template>

    <!-- QR Ready State -->
    <template v-else-if="connectionStore.connectionStatus === 'qr_ready'">
      <ion-card-header>
        <StatusBadge status="connecting" :show-label="true" size="md" />
        <ion-text class="status-text">امسح رمز QR</ion-text>
      </ion-card-header>
      <ion-card-content>
        <QRDisplay :qr-data="connectionStore.qr?.qrDataUrl || connectionStore.qr?.qr || null" />
        <ion-note class="qr-hint">افتح واتساب على هاتفك وامسح هذا الكود</ion-note>
      </ion-card-content>
    </template>

    <!-- Reconnecting State -->
    <template v-else-if="connectionStore.reconnecting">
      <ion-card-header>
        <StatusBadge status="connecting" :show-label="true" size="md" />
      </ion-card-header>
      <ion-card-content>
        <div class="reconnecting-info">
          <ion-spinner name="crescent" />
          <ion-note class="reconnect-text">
            جاري إعادة الاتصال... ({{ connectionStore.reconnectionAttempts }}/{{ connectionStore.reconnectionMax }})
          </ion-note>
        </div>
      </ion-card-content>
    </template>

    <!-- Disconnected State -->
    <template v-else>
      <ion-card-header>
        <StatusBadge status="disconnected" :show-label="true" size="md" />
      </ion-card-header>
      <ion-card-content>
        <ion-button expand="block" @click="handleInit" class="connect-btn">
          <ion-icon slot="start" :icon="qrCodeOutline" />
          اتصل بواتساب
        </ion-button>
      </ion-card-content>
    </template>
  </ion-card>
</template>

<script setup lang="ts">
import { IonCard, IonCardHeader, IonCardContent, IonButton, IonIcon, IonSpinner, IonText, IonNote, toastController } from '@ionic/vue'
import { logOutOutline, qrCodeOutline } from 'ionicons/icons'
import { useConnectionStore } from '@/stores/connection'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import AvatarInitial from '@/components/shared/AvatarInitial.vue'
import QRDisplay from './QRDisplay.vue'

const connectionStore = useConnectionStore()

async function handleInit() {
  try {
    await connectionStore.init()
    await connectionStore.fetchQR()
  } catch {
    const toast = await toastController.create({
      message: 'فشل الاتصال، يرجى المحاولة مرة أخرى',
      duration: 4000,
      position: 'top',
      color: 'danger',
      buttons: [{ text: 'حسناً', role: 'cancel' }]
    })
    await toast.present()
  }
}

async function handleLogout() {
  try {
    await connectionStore.logout()
    const toast = await toastController.create({
      message: 'تم تسجيل الخروج',
      duration: 2500,
      position: 'top',
      color: 'success',
      buttons: [{ text: 'حسناً', role: 'cancel' }]
    })
    await toast.present()
  } catch {
    const toast = await toastController.create({
      message: 'فشل تسجيل الخروج',
      duration: 4000,
      position: 'top',
      color: 'danger',
      buttons: [{ text: 'حسناً', role: 'cancel' }]
    })
    await toast.present()
  }
}
</script>

<style scoped>
.connection-card {
  --background: var(--wa-surface);
  border-radius: var(--wa-radius-xl);
  box-shadow: var(--wa-shadow-md);
  margin: 0 0 var(--wa-space-6);
}

.connection-card ion-card-header {
  display: flex;
  align-items: center;
  gap: var(--wa-space-3);
  padding-bottom: 0;
}

.status-text {
  font-size: var(--wa-text-base);
  font-weight: var(--wa-font-semibold);
}

.account-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: var(--wa-space-6);
}

.account-name {
  font-size: var(--wa-text-xl);
  font-weight: var(--wa-font-bold);
  color: var(--wa-text-primary);
  margin: var(--wa-space-3) 0 var(--wa-space-1);
}

.account-jid {
  font-size: var(--wa-text-sm);
  direction: ltr;
}

.reconnecting-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wa-space-3);
  padding: var(--wa-space-6) 0;
}

.reconnect-text {
  font-size: var(--wa-text-sm);
}

.qr-hint {
  display: block;
  text-align: center;
  font-size: var(--wa-text-sm);
  margin: var(--wa-space-4) 0 0;
}

.connect-btn {
  --background: var(--wa-primary);
  --border-radius: var(--wa-radius-md);
  height: 48px;
  font-weight: var(--wa-font-semibold);
}

ion-button[fill="outline"][color="danger"] {
  --border-radius: var(--wa-radius-md);
  font-weight: var(--wa-font-semibold);
}
</style>
