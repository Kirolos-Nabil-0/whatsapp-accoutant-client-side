<template>
  <ion-page>
    <ion-header :class="['ion-no-border', 'app-header']">
      <ion-toolbar color="whatsapp">
        <ion-title class="header-title">محاسب واتساب</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding" aria-live="polite">
      <ion-grid>
        <ion-row class="ion-justify-content-center ion-align-items-center">
          <ion-col size="12" size-lg="6" size-md="8" size-sm="10">
            <!-- Loading State -->
            <LoadingSpinner
              v-if="loading"
              text="جاري التحميل..."
            />

            <!-- QR Code State -->
            <QRCard
              v-else-if="status?.status === 'qr_ready' && qr?.qrDataUrl"
              :qr-data-url="qr?.qrDataUrl"
              title="امسح رمز QR"
              subtitle="افتح واتساب على هاتفك وامسح هذا الكود"
              alt-text="رمز QR للاتصال بواتساب - امسح باستخدام تطبيق واتساب على هاتفك"
            />

            <!-- Connected State -->
            <template v-else-if="status?.connected">
              <StatusCard
                variant="success"
                title="متصل"
                :icon="checkmarkCircle"
                icon-aria-label="متصل"
              >
                <template #extra-content>
                  <p v-if="infoPushname" class="account-name">{{ infoPushname }}</p>
                  <p v-if="infoJid" class="account-phone">{{ formatPhone(infoJid) }}</p>
                </template>
              </StatusCard>

              <ion-button
                expand="block"
                @click="goToDashboard"
                class="action-button ion-margin-top"
                aria-label="الذهاب إلى لوحة التحكم"
              >
                <ion-icon slot="start" :icon="checkmarkCircle" />
                لوحة التحكم
              </ion-button>

              <ion-button
                expand="block"
                fill="outline"
                color="danger"
                @click="handleLogout"
                class="action-button ion-margin-top"
                aria-label="تسجيل الخروج من حساب واتساب"
              >
                <ion-icon slot="start" :icon="logOutOutline" />
                تسجيل الخروج
              </ion-button>
            </template>

            <!-- Connecting State -->
            <LoadingSpinner
              v-else-if="status?.status === 'connecting'"
              text="جاري الاتصال..."
              :sub-text="reconnecting ? `محاولة ${reconnectionAttempts} من ${reconnectionMax}` : undefined"
            />

            <!-- Disconnected State -->
            <template v-else>
              <StatusCard
                variant="disconnected"
                title="غير متصل"
                subtitle="اضغط على الزر أدناه للاتصال بواتساب"
                :icon="wifiOutline"
                icon-aria-label="غير متصل"
              />

              <ion-button
                expand="block"
                @click="handleConnect"
                class="action-button connect-button ion-margin-top"
                aria-label="الاتصال بواتساب"
              >
                <ion-icon slot="start" :icon="qrCodeOutline" />
                اتصل
              </ion-button>
            </template>
          </ion-col>
        </ion-row>
      </ion-grid>
    </ion-content>

    <!-- Error Toast -->
    <ion-toast
      :is-open="!!error"
      :message="error || ''"
      duration="4000"
      color="danger"
      position="top"
      :buttons="[
        {
          text: 'حسناً',
          role: 'cancel'
        }
      ]"
      @did-dismiss="handleDismiss"
      aria-live="assertive"
    />
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonIcon,
  IonToast,
  IonGrid,
  IonRow,
  IonCol
} from '@ionic/vue'
import { checkmarkCircle, logOutOutline, qrCodeOutline, wifiOutline } from 'ionicons/icons'
import { useConnectionStore } from '@/stores/connection'
import { StatusCard, QRCard, LoadingSpinner } from '@/components'

const router = useRouter()
const connectionStore = useConnectionStore()

// Use storeToRefs to maintain reactivity when destructuring
const { status, qr, loading, error, infoPushname, infoJid, reconnectionAttempts, reconnectionMax, reconnecting } = storeToRefs(connectionStore)

// Initialize store on component mount
onMounted(async () => {
  await connectionStore.initialize()
})

// Cleanup polling on unmount
onUnmounted(() => {
  connectionStore.stopPolling()
})

async function handleConnect() {
  await connectionStore.init()
}

async function handleLogout() {
  await connectionStore.logout()
}

function formatPhone(jid: string | undefined): string {
  if (!jid) return 'غير متوفر'
  const phone = jid?.split('@')[0] || ''
  if (phone.startsWith('20')) {
    return `0${phone.slice(2)}`
  }
  return phone || 'غير متوفر'
}

function handleDismiss() {
  connectionStore.clearError()
}

function goToDashboard() {
  router.push('/dashboard')
}
</script>

<style scoped>
/* Header */
.app-header {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-title {
  font-weight: 700;
  font-size: 1.1rem;
}

/* Account info - using Ion typography */
.account-name {
  font-size: 1.25rem;
  font-weight: 600;
  margin: var(--ion-margin-sm) 0 0;
  color: var(--ion-text-color);
}

.account-phone {
  font-size: 1rem;
  margin: var(--ion-margin-xs) 0 0;
  color: var(--ion-color-medium);
  direction: ltr;
}

/* Action buttons - using Ion CSS variables */
.action-button {
  margin: var(--ion-margin-md) 0;
  --border-radius: 12px;
  font-weight: 600;
  height: 52px;
}

.connect-button {
  --background: var(--ion-color-whatsapp);
  --background-hover: var(--ion-color-whatsapp-shade);
  --color: var(--ion-color-whatsapp-contrast);
}

/* RTL support for phone numbers */
[dir='rtl'] .account-phone {
  text-align: center;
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
