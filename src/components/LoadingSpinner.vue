<template>
  <div class="loading-container">
    <ion-spinner
      :name="spinnerName"
      :color="spinnerColor"
      class="spinner-large"
      :aria-label="ariaLabel"
    />
    <p v-if="text" class="loading-text">{{ text }}</p>
    <p v-if="subText" class="loading-subtext">{{ subText }}</p>
    <slot name="extra-content" />
  </div>
</template>

<script setup lang="ts">
import { IonSpinner } from '@ionic/vue'

interface Props {
  text?: string
  subText?: string
  spinnerName?: 'bubbles' | 'circles' | 'crescent' | 'dots' | 'lines' | 'lines-small'
  spinnerColor?: string
  ariaLabel?: string
}

withDefaults(defineProps<Props>(), {
  spinnerName: 'crescent',
  spinnerColor: 'whatsapp',
  ariaLabel: 'جاري التحميل'
})
</script>

<style scoped>
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 50vh;
  padding: var(--ion-spacing-xl);
  gap: var(--ion-spacing-lg);
}

.spinner-large {
  width: 48px;
  height: 48px;
}

.loading-text {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
  color: var(--ion-text-color);
}

.loading-subtext {
  font-size: 0.95rem;
  color: var(--ion-color-medium);
  margin: var(--ion-spacing-xs) 0 0;
  line-height: 1.5;
}

/* Animation for loading text */
@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.loading-text {
  animation: pulse 2s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .loading-text {
    animation: none;
  }
}
</style>
