<template>
  <ion-card class="qr-card">
    <ion-card-header class="qr-header">
      <h2 class="state-title ion-text-center">{{ title }}</h2>
      <p v-if="subtitle" class="state-subtitle ion-text-center">{{ subtitle }}</p>
    </ion-card-header>
    <ion-card-content class="ion-text-center">
      <div class="qr-image-wrapper">
        <img :src="qrDataUrl" :alt="altText" class="qr-image" />
      </div>
      <slot name="extra-content" />
    </ion-card-content>
  </ion-card>
</template>

<script setup lang="ts">
import { IonCard, IonCardHeader, IonCardContent } from '@ionic/vue'

interface Props {
  qrDataUrl: string
  title: string
  subtitle?: string
  altText?: string
}

withDefaults(defineProps<Props>(), {
  altText: 'رمز QR'
})
</script>

<style scoped>
.qr-card {
  border-radius: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: box-shadow var(--wa-transition-medium) ease;
  overflow: hidden;
}

.qr-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.qr-header {
  padding-bottom: var(--ion-spacing-md);
}

.qr-image-wrapper {
  padding: var(--ion-spacing-lg);
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  display: inline-block;
  transition: transform var(--wa-transition-medium) ease;
}

.qr-image-wrapper:hover {
  transform: scale(1.02);
}

.qr-image {
  width: 220px;
  height: 220px;
  display: block;
}

.state-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
  color: var(--ion-text-color);
}

.state-subtitle {
  font-size: 0.95rem;
  color: var(--ion-color-medium);
  margin: var(--ion-spacing-xs) 0 0;
  line-height: 1.5;
}

/* Light mode */
@media (prefers-color-scheme: light) {
  .qr-card {
    --background: #ffffff;
  }
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  .qr-card {
    --background: #1e1e1e;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.5);
  }

  .qr-card:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.6);
  }

  ion-card-header {
    --color: #ffffff;
  }

  .state-title {
    color: #ffffff;
  }

  .qr-image-wrapper {
    background: #ffffff;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.3);
  }
}

/* Responsive QR code size */
@media (max-width: 360px) {
  .qr-image {
    width: 180px;
    height: 180px;
  }
}
</style>
