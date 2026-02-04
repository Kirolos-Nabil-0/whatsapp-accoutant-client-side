<template>
  <ion-card class="session-info-card">
    <ion-card-header>
      <ion-card-title>معلومات الجلسة</ion-card-title>
    </ion-card-header>

    <ion-card-content>
      <ion-list lines="full" class="info-list">
        <!-- Account Name -->
        <ion-item class="info-item">
          <ion-icon slot="start" :icon="personOutline" class="info-icon" />
          <ion-label>
            <h3>اسم الحساب</h3>
            <p>{{ pushname || 'غير متوفر' }}</p>
          </ion-label>
        </ion-item>

        <!-- Phone Number -->
        <ion-item class="info-item">
          <ion-icon slot="start" :icon="callOutline" class="info-icon" />
          <ion-label>
            <h3>رقم الهاتف</h3>
            <p dir="ltr">{{ formattedPhone }}</p>
          </ion-label>
        </ion-item>

        <!-- Connection Status -->
        <ion-item class="info-item">
          <ion-icon slot="start" :icon="wifiOutline" :color="statusColor" class="info-icon" />
          <ion-label>
            <h3>حالة الاتصال</h3>
            <p :class="`status-text status-text-${statusColor}`">
              {{ statusText }}
            </p>
          </ion-label>
        </ion-item>

        <!-- Session Source -->
        <ion-item v-if="sessionSource" class="info-item">
          <ion-icon slot="start" :icon="serverOutline" class="info-icon" />
          <ion-label>
            <h3>مصدر الجلسة</h3>
            <p>{{ sessionSource === 'redis' ? 'Redis' : 'Local' }}</p>
          </ion-label>
        </ion-item>

        <!-- Session Size -->
        <ion-item v-if="sessionSize" class="info-item">
          <ion-icon slot="start" :icon="documentOutline" class="info-icon" />
          <ion-label>
            <h3>حجم الجلسة</h3>
            <p>{{ formattedSessionSize }}</p>
          </ion-label>
        </ion-item>

        <!-- Reconnection Attempts -->
        <ion-item v-if="reconnecting" class="info-item">
          <ion-icon slot="start" :icon="refreshOutline" color="warning" class="info-icon spinning" />
          <ion-label>
            <h3>إعادة الاتصال</h3>
            <p>محاولة {{ reconnectionAttempts }} من {{ reconnectionMax }}</p>
          </ion-label>
        </ion-item>
      </ion-list>
    </ion-card-content>
  </ion-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import type { ConnectionStatus } from '@/api/whatsapp-api'
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonList,
  IonItem,
  IonLabel,
  IonIcon
} from '@ionic/vue'
import {
  personOutline,
  callOutline,
  wifiOutline,
  serverOutline,
  documentOutline,
  refreshOutline
} from 'ionicons/icons'
import { useConnectionStore } from '@/stores/connection'

const connectionStore = useConnectionStore()

// Use storeToRefs to maintain reactivity while destructuring
const {
  infoPushname: pushname,
  infoJid: jid,
  connectionStatus,
  reconnecting,
  reconnectionAttempts,
  reconnectionMax
} = storeToRefs(connectionStore)

const sessionSource = computed(() => connectionStore.status?.session?.source)
const sessionSize = computed(() => connectionStore.status?.session?.size)

const formattedPhone = computed(() => {
  const rawJid = jid.value
  if (!rawJid) return 'غير متوفر'
  const phone = rawJid.split('@')[0] || ''
  if (phone.startsWith('20')) {
    return `0${phone.slice(2)}`
  }
  return phone || 'غير متوفر'
})

const statusColor = computed(() => {
  switch (connectionStatus.value) {
    case 'connected':
      return 'success'
    case 'connecting':
    case 'qr_ready':
      return 'warning'
    default:
      return 'medium'
  }
})

const statusText = computed(() => {
  switch (connectionStatus.value) {
    case 'connected':
      return 'متصل'
    case 'connecting':
      return 'جاري الاتصال...'
    case 'qr_ready':
      return 'جاهز للمسح'
    default:
      return 'غير متصل'
  }
})

const formattedSessionSize = computed(() => {
  if (!sessionSize.value) return ''
  const bytes = sessionSize.value
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
})
</script>

<style scoped>
.session-info-card {
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  margin-bottom: var(--ion-spacing-md);
  overflow: hidden;
}

.info-list {
  background: transparent;
  padding: 0;
}

.info-item {
  --padding-start: 0;
  --inner-padding-end: 0;
  --background: transparent;
}

.info-icon {
  font-size: 24px;
  margin-right: var(--ion-spacing-sm);
  color: var(--ion-color-whatsapp);
}

.info-item ion-label h3 {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--ion-color-medium);
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-item ion-label p {
  font-size: 1.05rem;
  font-weight: 500;
  color: var(--ion-text-color);
}

.status-text {
  font-weight: 600;
}

.status-text-success {
  color: var(--ion-color-success);
}

.status-text-warning {
  color: var(--ion-color-warning);
}

.status-text-medium {
  color: var(--ion-color-medium);
}

.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .spinning {
    animation: none;
  }
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  .session-info-card {
    --background: #1e1e1e;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.5);
  }

  ion-card-header {
    --color: #ffffff;
  }

  ion-card-title {
    color: #ffffff;
  }

  .info-item {
    --color: #e0e0e0;
  }

  .info-item ion-label p {
    color: #e0e0e0;
  }
}

/* Light mode */
@media (prefers-color-scheme: light) {
  .session-info-card {
    --background: #ffffff;
  }
}
</style>
