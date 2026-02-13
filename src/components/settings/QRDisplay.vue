<template>
  <div class="qr-display">
    <template v-if="qrData">
      <img :src="qrData" alt="رمز QR" class="qr-image" />
    </template>
    <template v-else>
      <div class="qr-placeholder">
        <ion-spinner name="crescent" />
        <ion-note>جاري تحميل رمز QR...</ion-note>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { IonSpinner, IonNote } from '@ionic/vue'

defineProps<{
  qrData: string | null
}>()
</script>

<style scoped>
.qr-display {
  display: flex;
  justify-content: center;
  padding: var(--wa-space-4) 0;
}

.qr-image {
  width: 220px;
  height: 220px;
  border-radius: var(--wa-radius-md);
  border: 2px solid var(--wa-border);
}

.qr-placeholder {
  width: 220px;
  height: 220px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--wa-space-3);
  background: var(--wa-surface-secondary);
  border-radius: var(--wa-radius-md);
}

@media (min-width: 768px) {
  .qr-image { width: 280px; height: 280px; }
  .qr-placeholder { width: 280px; height: 280px; }
}
</style>
