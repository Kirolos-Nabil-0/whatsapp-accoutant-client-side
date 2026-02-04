<template>
  <ion-card class="status-card" :class="`status-card-${variant}`">
    <ion-card-content class="ion-text-center">
      <div class="status-icon-wrapper" :class="`status-icon-${variant}`">
        <ion-icon :icon="icon" class="status-icon" :aria-label="iconAriaLabel" />
      </div>
      <h2 class="state-title ion-margin-top">{{ title }}</h2>
      <p v-if="subtitle" class="state-subtitle">{{ subtitle }}</p>
      <slot name="extra-content" />
    </ion-card-content>
  </ion-card>
</template>

<script setup lang="ts">
import { IonCard, IonCardContent, IonIcon } from '@ionic/vue'
import type { Component } from 'vue'

interface Props {
  variant: 'success' | 'error' | 'warning' | 'info' | 'disconnected'
  title: string
  subtitle?: string
  icon: Component | string
  iconAriaLabel?: string
}

withDefaults(defineProps<Props>(), {
  iconAriaLabel: 'حالة'
})
</script>

<style scoped>
.status-card {
  border-radius: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: box-shadow var(--wa-transition-medium) ease;
  overflow: hidden;
}

.status-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.status-icon-wrapper {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}

.status-icon-success {
  background: rgba(39, 211, 102, 0.15);
}

.status-icon-success .status-icon {
  color: var(--ion-color-success);
}

.status-icon-error {
  background: rgba(255, 73, 81, 0.15);
}

.status-icon-error .status-icon {
  color: var(--ion-color-danger);
}

.status-icon-warning {
  background: rgba(255, 196, 9, 0.15);
}

.status-icon-warning .status-icon {
  color: #ffc409;
}

.status-icon-info {
  background: rgba(68, 138, 255, 0.15);
}

.status-icon-info .status-icon {
  color: var(--ion-color-primary);
}

.status-icon-disconnected {
  background: var(--ion-color-light-shade);
}

.status-icon-disconnected .status-icon {
  color: var(--ion-color-medium);
}

.status-icon {
  font-size: 48px;
}

.state-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin: var(--ion-spacing-sm) 0 0;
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
  .status-card {
    --background: #ffffff;
  }
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  .status-card {
    --background: #1e1e1e;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.5);
  }

  .status-card:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.6);
  }

  .state-title {
    color: #ffffff;
  }

  .status-icon-disconnected {
    background: rgba(255, 255, 255, 0.1);
  }
}
</style>
