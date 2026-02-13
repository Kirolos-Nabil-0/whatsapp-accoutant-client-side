<template>
  <ion-page>
    <PageHeader title="الإعدادات" />

    <ion-content :fullscreen="true">
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh">
        <ion-refresher-content />
      </ion-refresher>

      <div class="page-content">
        <ConnectionCard />

        <ShopSettingsCard />

        <ReceiptPreview />

        <!-- Server Health -->
        <ion-card class="health-card">
          <ion-card-header>
            <ion-card-title class="section-title">حالة الخادم</ion-card-title>
          </ion-card-header>
          <ion-list>
            <ion-item>
              <ion-icon
                slot="start"
                :icon="healthStatus === 'ok' ? checkmarkCircleOutline : alertCircleOutline"
                :color="healthStatus === 'ok' ? 'success' : 'danger'"
                class="health-icon"
              />
              <ion-label>
                <h3>{{ healthStatus === 'ok' ? 'الخادم متصل' : 'الخادم غير متصل' }}</h3>
                <p v-if="uptime">عمر الخادم: {{ uptime }}</p>
              </ion-label>
              <ion-button slot="end" fill="clear" size="small" @click="checkHealth" aria-label="تحديث">
                <ion-icon :icon="refreshOutline" />
              </ion-button>
            </ion-item>
          </ion-list>
        </ion-card>

        <CommandReference />

        <!-- App Debug Info -->
        <ion-accordion-group class="debug-section">
          <ion-accordion value="debug">
            <ion-item slot="header">
              <ion-icon slot="start" :icon="bugOutline" />
              <ion-label>معلومات التطبيق</ion-label>
            </ion-item>
            <div slot="content" class="debug-content">
              <pre v-if="debugData" class="debug-json wa-mono">{{ JSON.stringify(debugData, null, 2) }}</pre>
              <ion-button v-else fill="clear" size="small" @click="loadDebug">تحميل المعلومات</ion-button>
            </div>
          </ion-accordion>
        </ion-accordion-group>

        <!-- Actions -->
        <div class="actions-section">
          <ion-button
            expand="block"
            fill="outline"
            color="medium"
            @click="handleClearSession"
          >
            <ion-icon slot="start" :icon="trashOutline" />
            مسح الجلسة
          </ion-button>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import {
  IonPage, IonContent, IonRefresher, IonRefresherContent,
  IonCard, IonCardHeader, IonCardTitle,
  IonList, IonItem, IonIcon, IonLabel, IonButton,
  IonAccordionGroup, IonAccordion,
  alertController, toastController
} from '@ionic/vue'
import {
  checkmarkCircleOutline, alertCircleOutline, refreshOutline,
  bugOutline, trashOutline
} from 'ionicons/icons'
import { whatsappApi } from '@/api/whatsapp-api'
import { useConnectionStore } from '@/stores/connection'
import PageHeader from '@/components/shared/PageHeader.vue'
import ConnectionCard from '@/components/settings/ConnectionCard.vue'
import ShopSettingsCard from '@/components/settings/ShopSettingsCard.vue'
import CommandReference from '@/components/settings/CommandReference.vue'
import ReceiptPreview from '@/components/settings/ReceiptPreview.vue'
import { useSettingsStore } from '@/stores/settings'
import type { HealthResponse, DebugResponse } from '@/types'

const connectionStore = useConnectionStore()
const settingsStore = useSettingsStore()

const healthStatus = ref<'ok' | 'error'>('ok')
const healthData = ref<HealthResponse | null>(null)
const debugData = ref<DebugResponse | null>(null)
const uptime = ref('')

async function checkHealth() {
  try {
    healthData.value = await whatsappApi.getHealth()
    healthStatus.value = 'ok'
    uptime.value = formatUptime(healthData.value.uptime)
  } catch {
    healthStatus.value = 'error'
    uptime.value = ''
  }
}

function formatUptime(seconds: number): string {
  if (seconds < 60) return `${seconds} ثانية`
  if (seconds < 3600) return `${Math.floor(seconds / 60)} دقيقة`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} ساعة`
  return `${Math.floor(seconds / 86400)} يوم`
}

async function loadDebug() {
  try {
    debugData.value = await whatsappApi.getDebug()
  } catch {
    // silent fail
  }
}

async function handleClearSession() {
  const alert = await alertController.create({
    header: 'مسح الجلسة',
    message: 'سيتم حذف بيانات الجلسة وقد تحتاج لإعادة الاتصال. هل تريد المتابعة؟',
    buttons: [
      { text: 'إلغاء', role: 'cancel' },
      {
        text: 'مسح',
        role: 'destructive',
        handler: async () => {
          try {
            await connectionStore.clearSession()
            const toast = await toastController.create({
              message: 'تم مسح الجلسة',
              duration: 2500,
              position: 'top',
              color: 'success',
              buttons: [{ text: 'حسناً', role: 'cancel' }]
            })
            await toast.present()
          } catch {
            const toast = await toastController.create({
              message: 'فشل مسح الجلسة',
              duration: 4000,
              position: 'top',
              color: 'danger',
              buttons: [{ text: 'حسناً', role: 'cancel' }]
            })
            await toast.present()
          }
        }
      }
    ]
  })
  await alert.present()
}

async function handleRefresh(event: CustomEvent) {
  try {
    await Promise.all([
      connectionStore.fetchStatus(),
      checkHealth(),
      settingsStore.fetchSettings()
    ])
  } finally {
    (event.target as HTMLIonRefresherElement).complete()
  }
}

onMounted(async () => {
  await connectionStore.initialize()
  await Promise.all([
    checkHealth(),
    settingsStore.fetchSettings()
  ])
})

onUnmounted(() => {
  connectionStore.stopPolling()
})
</script>

<style scoped>
.health-card {
  --background: var(--wa-surface);
  border-radius: var(--wa-radius-lg);
  box-shadow: var(--wa-shadow-sm);
  margin: 0 0 var(--wa-space-6);
}

.health-card ion-card-header {
  padding-bottom: 0;
}

.health-card .section-title {
  font-size: var(--wa-text-lg);
  font-weight: var(--wa-font-bold);
}

.health-card ion-list {
  --background: transparent;
  padding: 0;
}

.health-card ion-item {
  --background: transparent;
}

.health-icon {
  font-size: 24px;
}

.debug-section {
  margin-bottom: var(--wa-space-6);
}

.debug-section ion-item {
  --background: var(--wa-surface);
}

.debug-content {
  padding: var(--wa-space-4);
  background: var(--wa-surface-secondary);
}

.debug-json {
  font-size: var(--wa-text-xs);
  color: var(--wa-text-secondary);
  white-space: pre-wrap;
  word-break: break-all;
  margin: 0;
  max-height: 300px;
  overflow-y: auto;
}

.actions-section {
  padding-bottom: var(--wa-space-8);
}

.actions-section ion-button {
  --border-radius: var(--wa-radius-md);
  font-weight: var(--wa-font-semibold);
}
</style>
