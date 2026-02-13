<template>
  <ion-card class="settings-card">
    <ion-card-header>
      <ion-card-title>إعدادات المتجر</ion-card-title>
    </ion-card-header>

    <ion-list>
      <!-- Shop Name -->
      <ion-item>
        <ion-icon slot="start" :icon="storefrontOutline" />
        <ion-input
          v-model="form.shopName"
          label="اسم المتجر"
          label-placement="stacked"
          :placeholder="settingsStore.shopName"
          @ion-blur="saveField('shopName', form.shopName)"
        />
      </ion-item>

      <!-- Owner Phone -->
      <ion-item>
        <ion-icon slot="start" :icon="callOutline" />
        <ion-input
          v-model="form.ownerPhone"
          label="رقم صاحب المتجر"
          label-placement="stacked"
          type="tel"
          dir="ltr"
          placeholder="01xxxxxxxxx"
          @ion-blur="saveField('ownerPhone', form.ownerPhone)"
        />
      </ion-item>

      <!-- Currency -->
      <ion-item>
        <ion-icon slot="start" :icon="cashOutline" />
        <ion-input
          v-model="form.currency"
          label="العملة"
          label-placement="stacked"
          placeholder="جنيه"
          @ion-blur="saveField('currency', form.currency)"
        />
      </ion-item>

      <!-- Font Preset -->
      <ion-item>
        <ion-icon slot="start" :icon="textOutline" />
        <ion-select
          v-model="form.fontPreset"
          label="نوع الخط"
          label-placement="stacked"
          interface="action-sheet"
          :interface-options="{ header: 'اختر نوع الخط' }"
          @ion-change="saveField('fontPreset', form.fontPreset)"
        >
          <ion-select-option
            v-for="(label, key) in settingsStore.FONT_LABELS"
            :key="key"
            :value="key"
          >
            {{ label }}
          </ion-select-option>
        </ion-select>
      </ion-item>

      <!-- Badge Preset -->
      <ion-item>
        <ion-icon slot="start" :icon="pricetagOutline" />
        <ion-select
          v-model="form.badgePreset"
          label="شكل الشارة"
          label-placement="stacked"
          interface="action-sheet"
          :interface-options="{ header: 'اختر شكل الشارة' }"
          @ion-change="saveField('badgePreset', form.badgePreset)"
        >
          <ion-select-option
            v-for="(label, key) in settingsStore.BADGE_LABELS"
            :key="key"
            :value="key"
          >
            {{ label }}
          </ion-select-option>
        </ion-select>
      </ion-item>

      <!-- Primary Color -->
      <ion-item>
        <ion-icon slot="start" :icon="colorPaletteOutline" />
        <ion-label position="stacked">اللون الأساسي</ion-label>
        <div class="color-picker-row" slot="end">
          <div
            v-for="color in presetColors"
            :key="color"
            class="color-swatch"
            :class="{ active: form.primaryColor === color }"
            :style="{ backgroundColor: color }"
            role="button"
            :aria-label="`لون ${color}`"
            @click="selectColor(color)"
          />
          <label class="color-custom" :style="{ backgroundColor: form.primaryColor }">
            <input
              type="color"
              :value="form.primaryColor"
              class="color-input-hidden"
              @change="handleCustomColor"
            />
          </label>
        </div>
      </ion-item>
    </ion-list>

    <!-- Save indicator -->
    <ion-note v-if="settingsStore.saving" class="save-indicator">
      <ion-spinner name="dots" /> جاري الحفظ...
    </ion-note>
    <ion-note v-if="settingsStore.error" color="danger" class="save-indicator error-text">
      {{ settingsStore.error }}
    </ion-note>
  </ion-card>
</template>

<script setup lang="ts">
import { reactive, watchEffect } from 'vue'
import {
  IonCard, IonCardHeader, IonCardTitle,
  IonList, IonItem, IonIcon, IonInput, IonLabel,
  IonSelect, IonSelectOption, IonNote, IonSpinner,
  toastController
} from '@ionic/vue'
import {
  storefrontOutline, callOutline, cashOutline,
  textOutline, pricetagOutline, colorPaletteOutline
} from 'ionicons/icons'
import { useSettingsStore } from '@/stores/settings'
import type { UpdateShopSettingsRequest } from '@/types'

const settingsStore = useSettingsStore()

const presetColors = [
  '#1B8A5A', '#1a73e8', '#E53935', '#FB8C00',
  '#8E24AA', '#00897B', '#5C6BC0', '#78909C'
]

const form = reactive({
  shopName: '',
  ownerPhone: '',
  currency: '',
  fontPreset: 'modern' as string,
  badgePreset: 'rounded-rect' as string,
  primaryColor: '#1B8A5A'
})

// Sync form with store when settings load
watchEffect(() => {
  if (settingsStore.settings) {
    form.shopName = settingsStore.settings.shopName
    form.ownerPhone = settingsStore.settings.ownerPhone
    form.currency = settingsStore.settings.currency
    form.fontPreset = settingsStore.settings.fontPreset
    form.badgePreset = settingsStore.settings.badgePreset
    form.primaryColor = settingsStore.settings.primaryColor
  }
})

async function saveField(field: keyof UpdateShopSettingsRequest, value: string) {
  if (!value || (settingsStore.settings && settingsStore.settings[field as keyof typeof settingsStore.settings] === value)) return
  try {
    await settingsStore.updateSettings({ [field]: value })
  } catch {
    const toast = await toastController.create({
      message: settingsStore.error || 'فشل حفظ الإعداد',
      duration: 3000,
      position: 'top',
      color: 'danger'
    })
    await toast.present()
  }
}

function selectColor(color: string) {
  form.primaryColor = color
  saveField('primaryColor', color)
}

function handleCustomColor(event: Event) {
  const target = event.target as HTMLInputElement
  form.primaryColor = target.value
  saveField('primaryColor', target.value)
}
</script>

<style scoped>
.settings-card {
  margin-bottom: var(--wa-space-6);
}

.settings-card ion-card-header {
  padding-bottom: 0;
}

.settings-card ion-card-title {
  font-size: var(--wa-text-lg);
  font-weight: var(--wa-font-bold);
}

.settings-card ion-list {
  --background: transparent;
  padding: 0;
}

.settings-card ion-item {
  --background: transparent;
  --padding-start: var(--wa-space-4);
}

.settings-card ion-item ion-icon {
  font-size: 20px;
  color: var(--wa-text-secondary);
}

.color-picker-row {
  display: flex;
  align-items: center;
  gap: var(--wa-space-2);
  padding: var(--wa-space-2) 0;
}

.color-swatch {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid transparent;
  transition: transform var(--wa-transition-fast) var(--wa-ease-default),
    border-color var(--wa-transition-fast) var(--wa-ease-default);
}

.color-swatch:hover {
  transform: scale(1.15);
}

.color-swatch.active {
  border-color: var(--wa-text-primary);
  transform: scale(1.15);
}

.color-custom {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  cursor: pointer;
  border: 2px dashed var(--wa-border);
  position: relative;
  overflow: hidden;
}

.color-input-hidden {
  opacity: 0;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
  border: none;
  padding: 0;
}

.save-indicator {
  display: flex;
  align-items: center;
  gap: var(--wa-space-2);
  padding: var(--wa-space-2) var(--wa-space-4) var(--wa-space-4);
  font-size: var(--wa-text-sm);
  color: var(--wa-text-secondary);
}

.error-text {
  color: var(--wa-danger);
}

.save-indicator ion-spinner {
  width: 16px;
  height: 16px;
}
</style>
