<template>
  <ion-grid class="customer-actions">
    <ion-row>
      <ion-col>
        <ion-button expand="block" fill="clear" class="action-btn" @click="$emit('sendMessage')" aria-label="رسالة">
          <div class="action-inner">
            <ion-icon :icon="chatbubbleOutline" />
            <ion-label>رسالة</ion-label>
          </div>
        </ion-button>
      </ion-col>
      <ion-col>
        <ion-button expand="block" fill="clear" class="action-btn" @click="$emit('addTransaction')" aria-label="معاملة">
          <div class="action-inner">
            <ion-icon :icon="addCircleOutline" />
            <ion-label>معاملة</ion-label>
          </div>
        </ion-button>
      </ion-col>
      <ion-col>
        <ion-button expand="block" fill="clear" class="action-btn" @click="$emit('call')" aria-label="اتصال">
          <div class="action-inner">
            <ion-icon :icon="callOutline" />
            <ion-label>اتصال</ion-label>
          </div>
        </ion-button>
      </ion-col>
    </ion-row>
  </ion-grid>
</template>

<script setup lang="ts">
import { IonGrid, IonRow, IonCol, IonButton, IonIcon, IonLabel } from '@ionic/vue'
import { chatbubbleOutline, addCircleOutline, callOutline } from 'ionicons/icons'

defineProps<{
  phone: string
}>()

defineEmits<{
  'sendMessage': []
  'addTransaction': []
  'call': []
}>()
</script>

<style scoped>
.customer-actions {
  padding: var(--wa-space-4);
}

.action-btn {
  --background: var(--wa-surface-secondary);
  --background-hover: var(--wa-border-light);
  --border-radius: var(--wa-radius-md);
  --padding-start: 0;
  --padding-end: 0;
  height: 72px;
}

.action-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--wa-space-2);
}

.action-inner ion-icon {
  font-size: 24px;
  color: var(--wa-primary);
}

.action-inner ion-label {
  font-size: var(--wa-text-sm);
  font-weight: var(--wa-font-semibold);
  color: var(--wa-text-secondary);
}
</style>
