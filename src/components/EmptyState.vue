<template>
  <div class="empty-state-container">
    <ion-card class="empty-state-card">
      <ion-card-content class="empty-state-content">
        <div class="empty-state-icon-wrapper">
          <ion-icon :icon="icon" class="empty-state-icon" />
        </div>

        <h2 class="empty-state-title">{{ title }}</h2>

        <p v-if="subtitle" class="empty-state-subtitle">
          {{ subtitle }}
        </p>

        <slot name="extra-content" />

        <ion-button
          v-if="actionText"
          fill="outline"
          @click="$emit('action')"
          class="empty-state-action"
        >
          <ion-icon slot="start" :icon="arrowForwardOutline" />
          {{ actionText }}
        </ion-button>
      </ion-card-content>
    </ion-card>
  </div>
</template>

<script setup lang="ts">
import { type Component } from 'vue'
import {
  IonCard,
  IonCardContent,
  IonIcon,
  IonButton
} from '@ionic/vue'
import { arrowForwardOutline } from 'ionicons/icons'

interface Props {
  title: string
  subtitle?: string
  icon: Component | string
  actionText?: string
}

withDefaults(defineProps<Props>(), {
  subtitle: '',
  actionText: ''
})

defineEmits<{
  action: []
}>()
</script>

<style scoped>
.empty-state-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 50vh;
  padding: var(--ion-spacing-xl);
}

.empty-state-card {
  border-radius: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  max-width: 500px;
  width: 100%;
  overflow: hidden;
}

.empty-state-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: var(--ion-spacing-2xl);
}

.empty-state-icon-wrapper {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: rgba(37, 211, 102, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: var(--ion-spacing-lg);
}

.empty-state-icon {
  font-size: 48px;
  color: var(--ion-color-whatsapp);
}

.empty-state-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--ion-text-color);
  margin: 0 0 var(--ion-spacing-sm);
}

.empty-state-subtitle {
  font-size: 0.95rem;
  color: var(--ion-color-medium);
  margin: 0 0 var(--ion-spacing-lg);
  line-height: 1.6;
}

.empty-state-action {
  margin-top: var(--ion-spacing-md);
  --border-radius: 12px;
  font-weight: 600;
}

/* Light mode */
@media (prefers-color-scheme: light) {
  .empty-state-card {
    --background: #ffffff;
  }
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  .empty-state-card {
    --background: #1e1e1e;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.5);
  }

  .empty-state-icon-wrapper {
    background: rgba(37, 211, 102, 0.15);
  }

  .empty-state-title {
    color: #ffffff;
  }
}
</style>
