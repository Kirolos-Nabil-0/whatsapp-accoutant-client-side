<template>
  <div class="empty-state" role="status">
    <div class="empty-icon-wrapper">
      <ion-icon :icon="icon" class="empty-icon" />
    </div>
    <ion-text>
      <h3 class="empty-title">{{ title }}</h3>
    </ion-text>
    <ion-note v-if="subtitle" class="empty-subtitle">{{ subtitle }}</ion-note>
    <ion-button v-if="actionText" fill="outline" @click="$emit('action')" class="empty-action">
      {{ actionText }}
    </ion-button>
  </div>
</template>

<script setup lang="ts">
import { IonIcon, IonButton, IonText, IonNote } from '@ionic/vue'

defineProps<{
  icon: string
  title: string
  subtitle?: string
  actionText?: string
}>()

defineEmits<{ action: [] }>()
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: var(--wa-space-12) var(--wa-space-4);
  min-height: 300px;
  justify-content: center;
}
.empty-icon-wrapper {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  background: rgba(var(--wa-primary-light-rgb), 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: var(--wa-space-5);
}
.empty-icon { font-size: 48px; color: var(--wa-primary); }
.empty-title {
  font-size: var(--wa-text-xl);
  font-weight: var(--wa-font-bold);
  color: var(--wa-text-primary);
  margin: 0 0 var(--wa-space-2);
}
.empty-subtitle {
  display: block;
  font-size: var(--wa-text-base);
  margin: 0 0 var(--wa-space-5);
  max-width: 280px;
  line-height: var(--wa-leading-normal);
}
.empty-action {
  --border-radius: var(--wa-radius-md);
  --color: var(--wa-primary);
  font-weight: var(--wa-font-semibold);
}
</style>
