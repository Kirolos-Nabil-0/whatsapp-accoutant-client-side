<template>
  <ion-card class="debug-card">
    <ion-card-header class="debug-header" @click="toggleExpanded">
      <ion-card-title class="debug-title">
        <ion-icon :icon="bugOutline" class="debug-icon" />
        معلومات التصحيح
        <ion-icon
          :icon="isExpanded ? chevronUpOutline : chevronDownOutline"
          class="expand-icon"
        />
      </ion-card-title>
    </ion-card-header>

    <transition name="expand">
      <ion-card-content v-if="isExpanded" class="debug-content">
        <!-- Environment Info -->
        <div v-if="debugData.environment" class="debug-section">
          <h4 class="debug-section-title">البيئة</h4>
          <pre class="debug-json">{{ formatJson(debugData.environment) }}</pre>
        </div>

        <!-- WhatsApp State -->
        <div v-if="debugData.whatsappState" class="debug-section">
          <h4 class="debug-section-title">حالة واتساب</h4>
          <pre class="debug-json">{{ formatJson(debugData.whatsappState) }}</pre>
        </div>

        <!-- Session Info -->
        <div v-if="debugData.sessionInfo" class="debug-section">
          <h4 class="debug-section-title">معلومات الجلسة</h4>
          <pre class="debug-json">{{ formatJson(debugData.sessionInfo) }}</pre>
        </div>

        <!-- Recent Logs -->
        <div v-if="debugData.recentLogs?.length" class="debug-section">
          <h4 class="debug-section-title">السجلات الأخيرة</h4>
          <div class="debug-logs">
            <div
              v-for="(log, index) in debugData.recentLogs"
              :key="index"
              class="debug-log-entry"
              :class="`log-level-${log.level.toLowerCase()}`"
            >
              <span class="log-timestamp">{{ log.timestamp }}</span>
              <span class="log-level">[{{ log.level }}]</span>
              <span class="log-message">{{ log.message }}</span>
            </div>
          </div>
        </div>

        <!-- No Debug Data -->
        <div v-if="!hasDebugData" class="no-data">
          <ion-text color="medium">لا توجد بيانات تصحيح متاحة</ion-text>
        </div>

        <!-- Refresh Button -->
        <ion-button
          fill="outline"
          size="small"
          :disabled="loading"
          @click="refreshDebug"
          class="refresh-button"
        >
          <ion-icon slot="start" :icon="refreshOutline" />
          تحديث
        </ion-button>
      </ion-card-content>
    </transition>
  </ion-card>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonButton,
  IonIcon,
  IonText
} from '@ionic/vue'
import { bugOutline, chevronUpOutline, chevronDownOutline, refreshOutline } from 'ionicons/icons'
import { whatsappApi, type DebugResponse } from '@/api/whatsapp-api'

const isExpanded = ref(false)
const loading = ref(false)
const debugData = ref<DebugResponse>({})

const hasDebugData = computed(() => {
  return !!(
    debugData.value.environment ||
    debugData.value.whatsappState ||
    debugData.value.sessionInfo ||
    debugData.value.recentLogs?.length
  )
})

function toggleExpanded() {
  if (!isExpanded.value && !hasDebugData.value) {
    fetchDebugData()
  }
  isExpanded.value = !isExpanded.value
}

async function fetchDebugData() {
  loading.value = true
  try {
    debugData.value = await whatsappApi.getDebug()
  } catch {
    debugData.value = {}
  } finally {
    loading.value = false
  }
}

function refreshDebug() {
  fetchDebugData()
}

function formatJson(data: Record<string, unknown>): string {
  return JSON.stringify(data, null, 2)
}

// Load debug data on mount (don't expand)
onMounted(() => {
  // Pre-fetch but don't expand
  // fetchDebugData()
})
</script>

<style scoped>
.debug-card {
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  overflow: hidden;
  margin-bottom: var(--ion-spacing-md);
}

.debug-header {
  cursor: pointer;
  user-select: none;
  transition: background-color 0.2s ease;
}

.debug-header:hover {
  background: rgba(0, 0, 0, 0.02);
}

.debug-title {
  display: flex;
  align-items: center;
  gap: var(--ion-spacing-sm);
  font-size: 1rem;
}

.debug-icon {
  font-size: 22px;
  color: var(--ion-color-warning);
}

.expand-icon {
  font-size: 20px;
  margin-right: auto;
  color: var(--ion-color-medium);
  transition: transform 0.3s ease;
}

.debug-content {
  background: rgba(0, 0, 0, 0.03);
  border-radius: 0 0 16px 16px;
  padding: var(--ion-spacing-md);
}

.debug-section {
  margin-bottom: var(--ion-spacing-md);
}

.debug-section:last-of-type {
  margin-bottom: var(--ion-spacing-lg);
}

.debug-section-title {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--ion-color-medium);
  margin: 0 0 var(--ion-spacing-xs);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.debug-json {
  background: var(--ion-color-darker);
  color: var(--ion-color-light);
  padding: var(--ion-spacing-sm);
  border-radius: 8px;
  font-size: 0.75rem;
  overflow-x: auto;
  margin: 0;
  direction: ltr;
  text-align: left;
}

.debug-logs {
  background: var(--ion-color-darker);
  border-radius: 8px;
  padding: var(--ion-spacing-sm);
  max-height: 200px;
  overflow-y: auto;
}

.debug-log-entry {
  font-family: 'Courier New', monospace;
  font-size: 0.7rem;
  padding: 4px 0;
  color: var(--ion-color-light);
  direction: ltr;
  text-align: left;
}

.log-timestamp {
  color: var(--ion-color-medium);
}

.log-level {
  color: var(--ion-color-primary);
  margin-right: 8px;
}

.log-level-error {
  color: var(--ion-color-danger);
}

.log-level-warn {
  color: var(--ion-color-warning);
}

.log-message {
  color: var(--ion-color-light);
}

.no-data {
  text-align: center;
  padding: var(--ion-spacing-lg) 0;
}

.refresh-button {
  margin-top: var(--ion-spacing-sm);
}

/* Expand transition */
.expand-enter-active,
.expand-leave-active {
  transition: all 0.3s ease;
  max-height: 500px;
  overflow: hidden;
}

.expand-enter-from,
.expand-leave-to {
  max-height: 0;
  opacity: 0;
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  .debug-card {
    --background: #1e1e1e;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.5);
  }

  .debug-header:hover {
    background: rgba(255, 255, 255, 0.05);
  }

  ion-card-header {
    --color: #ffffff;
  }

  ion-card-title {
    color: #ffffff;
  }

  .debug-content {
    background: rgba(255, 255, 255, 0.03);
  }
}

/* Light mode */
@media (prefers-color-scheme: light) {
  .debug-card {
    --background: #ffffff;
  }
}
</style>
