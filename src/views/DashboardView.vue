<template>
  <ion-page>
    <ion-header :class="['ion-no-border', 'app-header']">
      <ion-toolbar color="whatsapp">
        <ion-title class="header-title">لوحة التحكم</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="handleLogout" aria-label="تسجيل الخروج">
            <ion-icon slot="icon-only" :icon="logOutOutline" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh">
        <ion-refresher-content />
      </ion-refresher>

      <ion-grid>
        <ion-row>
          <ion-col size="12" size-md="10" offset-md="1" size-lg="8" offset-lg="2">
            <!-- Session Info -->
            <SessionInfo />

            <!-- Accounting Summary -->
            <AccountingSummary />

            <!-- Quick Actions -->
            <ion-card class="actions-card">
              <ion-card-header>
                <ion-card-title>إجراءات سريعة</ion-card-title>
              </ion-card-header>
              <ion-card-content>
                <ion-row class="ion-margin-top">
                  <ion-col size="12" size-md="6">
                    <ion-button
                      expand="block"
                      color="primary"
                      @click="goToAccounting"
                      class="quick-action-button"
                    >
                      <ion-icon slot="start" :icon="receiptOutline" />
                      إدارة الحسابات
                    </ion-button>
                  </ion-col>
                  <ion-col size="12" size-md="6">
                    <ion-button
                      expand="block"
                      color="whatsapp"
                      @click="goToMessages"
                      class="quick-action-button"
                    >
                      <ion-icon slot="start" :icon="chatbubbleOutline" />
                      إرسال رسالة
                    </ion-button>
                  </ion-col>
                </ion-row>
              </ion-card-content>
            </ion-card>

            <!-- Debug Info -->
            <DebugCard />

            <!-- Health Status -->
            <ion-card class="health-card">
              <ion-card-header>
                <ion-card-title>حالة الخادم</ion-card-title>
              </ion-card-header>
              <ion-card-content>
                <ion-item>
                  <ion-icon
                    slot="start"
                    :icon="healthStatus === 'ok' ? checkmarkCircle : alertCircle"
                    :color="healthStatus === 'ok' ? 'success' : 'danger'"
                    class="health-icon"
                  />
                  <ion-label>
                    <h3>{{ healthStatus === 'ok' ? 'متصل' : 'غير متصل' }}</h3>
                    <p v-if="healthData">
                      عمر الخادم: {{ formatUptime(healthData.uptime) }}
                    </p>
                  </ion-label>
                </ion-item>
                <ion-button
                  fill="clear"
                  size="small"
                  @click="checkHealth"
                  class="refresh-health-button"
                >
                  <ion-icon slot="start" :icon="refreshOutline" />
                  تحديث
                </ion-button>
              </ion-card-content>
            </ion-card>
          </ion-col>
        </ion-row>
      </ion-grid>
    </ion-content>

    <!-- Logout Confirmation Alert -->
    <ion-alert
      :is-open="showLogoutAlert"
      header="تأكيد تسجيل الخروج"
      message="هل أنت متأكد من تسجيل الخروج من واتساب؟"
      :buttons="[
        {
          text: 'إلغاء',
          role: 'cancel'
        },
        {
          text: 'تسجيل الخروج',
          role: 'destructive',
          handler: handleLogout
        }
      ]"
      @did-dismiss="showLogoutAlert = false"
    />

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
      @did-dismiss="error = null"
    />
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonRefresher,
  IonRefresherContent,
  IonGrid,
  IonRow,
  IonCol,
  IonButton,
  IonButtons,
  IonIcon,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonItem,
  IonLabel,
  IonAlert,
  IonToast
} from '@ionic/vue'
import {
  logOutOutline,
  chatbubbleOutline,
  receiptOutline,
  checkmarkCircle,
  alertCircle,
  refreshOutline
} from 'ionicons/icons'
import { useConnectionStore } from '@/stores/connection'
import { useAccountingStore } from '@/stores/accounting'
import { whatsappApi, type HealthResponse } from '@/api/whatsapp-api'
import { SessionInfo, DebugCard, AccountingSummary } from '@/components'

const router = useRouter()
const connectionStore = useConnectionStore()
const accountingStore = useAccountingStore()

const showLogoutAlert = ref(false)
const healthStatus = ref<'ok' | 'error'>('ok')
const healthData = ref<HealthResponse | null>(null)
const error = ref<string | null>(null)

function goToMessages() {
  router.push('/messages')
}

function goToAccounting() {
  router.push('/accounting')
}

async function handleLogout() {
  try {
    await connectionStore.logout()
    showLogoutAlert.value = false
    router.push('/connection')
  } catch (err) {
    error.value = 'فشل تسجيل الخروج'
  }
}

async function handleRefresh(event: CustomEvent) {
  try {
    await Promise.all([
      accountingStore.fetchCustomers(),
      checkHealth()
    ])
  } catch (err) {
    // Errors are handled by stores
  } finally {
    ;(event.target as HTMLIonRefresherElement)?.complete()
  }
}

async function checkHealth() {
  try {
    healthData.value = await whatsappApi.getHealth()
    healthStatus.value = 'ok'
  } catch {
    healthStatus.value = 'error'
  }
}

function formatUptime(seconds: number): string {
  if (seconds < 60) return `${seconds} ثانية`
  if (seconds < 3600) return `${Math.floor(seconds / 60)} دقيقة`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} ساعة`
  return `${Math.floor(seconds / 86400)} يوم`
}

onMounted(() => {
  checkHealth()
  // Fetch accounting data for summary (don't block on errors)
  accountingStore.fetchCustomers().catch(() => {
    // Error will be displayed in AccountingSummary component
  })
})
</script>

<style scoped>
/* Header styling */
.app-header {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-title {
  font-weight: 700;
  font-size: 1.1rem;
}

/* Cards styling */
.actions-card,
.health-card {
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  margin-bottom: var(--ion-spacing-md);
  overflow: hidden;
}

/* Quick action buttons */
.quick-action-button {
  height: 56px;
  --border-radius: 12px;
  font-weight: 600;
  margin-bottom: var(--ion-spacing-sm);
}

.logout-button {
  --border-width: 2px;
}

/* Health card specific */
.health-icon {
  font-size: 28px;
}

.refresh-health-button {
  margin-top: var(--ion-spacing-sm);
}

/* Dark mode adjustments */
@media (prefers-color-scheme: dark) {
  ion-content {
    --background: #121212;
  }

  .actions-card,
  .health-card {
    --background: #1e1e1e;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.5);
  }

  ion-card-header {
    --color: #ffffff;
  }

  ion-card-title {
    color: #ffffff;
  }

  ion-item {
    --background: transparent;
    --color: #e0e0e0;
  }
}

/* Light mode specific styling */
@media (prefers-color-scheme: light) {
  ion-content {
    --background: #f5f5f5;
  }

  .actions-card,
  .health-card {
    --background: #ffffff;
  }
}
</style>
