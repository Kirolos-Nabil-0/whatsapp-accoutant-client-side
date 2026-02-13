import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { whatsappApi } from '@/api/whatsapp-api'
import type { ShopSettings, UpdateShopSettingsRequest, FontPreset, BadgePreset } from '@/types'

const FONT_MAP: Record<FontPreset, string> = {
  modern: "'Cairo', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  classic: "'Amiri', 'Times New Roman', serif",
  rounded: "'Tajawal', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  minimal: "'El Messiri', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
}

const FONT_LABELS: Record<FontPreset, string> = {
  modern: 'عصري',
  classic: 'كلاسيكي',
  rounded: 'مدور',
  minimal: 'بسيط'
}

const BADGE_LABELS: Record<BadgePreset, string> = {
  'rounded-rect': 'مستطيل مدور',
  circle: 'دائري',
  banner: 'شريط',
  underline: 'خط سفلي'
}

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref<ShopSettings | null>(null)
  const loading = ref(false)
  const saving = ref(false)
  const error = ref<string | null>(null)

  const shopName = computed(() => settings.value?.shopName || 'المتجر')
  const currency = computed(() => settings.value?.currency || 'جنيه')
  const fontPreset = computed(() => settings.value?.fontPreset || 'modern')
  const badgePreset = computed(() => settings.value?.badgePreset || 'rounded-rect')
  const primaryColor = computed(() => settings.value?.primaryColor || '#1B8A5A')
  const ownerPhone = computed(() => settings.value?.ownerPhone || '')

  async function fetchSettings() {
    loading.value = true
    error.value = null
    try {
      settings.value = await whatsappApi.getSettings()
      applyTheme()
    } catch (e: unknown) {
      const err = e as { message?: string }
      error.value = err.message || 'فشل تحميل الإعدادات'
    } finally {
      loading.value = false
    }
  }

  async function updateSettings(payload: UpdateShopSettingsRequest) {
    saving.value = true
    error.value = null
    try {
      settings.value = await whatsappApi.updateSettings(payload)
      applyTheme()
    } catch (e: unknown) {
      const err = e as { message?: string }
      error.value = err.message || 'فشل حفظ الإعدادات'
      throw e
    } finally {
      saving.value = false
    }
  }

  function applyTheme() {
    if (!settings.value) return
    const root = document.documentElement

    // Apply primary color
    const color = settings.value.primaryColor || '#1B8A5A'
    root.style.setProperty('--wa-primary', color)
    root.style.setProperty('--ion-color-primary', color)

    // Compute lighter tint for hover/tint states
    const tint = lightenColor(color, 20)
    const shade = darkenColor(color, 15)
    root.style.setProperty('--wa-primary-light', tint)
    root.style.setProperty('--wa-primary-dark', shade)
    root.style.setProperty('--ion-color-primary-shade', shade)
    root.style.setProperty('--ion-color-primary-tint', tint)

    // Compute RGB values
    const rgb = hexToRgb(color)
    if (rgb) {
      root.style.setProperty('--wa-primary-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`)
      root.style.setProperty('--ion-color-primary-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`)
    }

    // Apply font preset
    const font = FONT_MAP[settings.value.fontPreset] || FONT_MAP.modern
    root.style.setProperty('--wa-font-family', font)
    root.style.setProperty('--ion-font-family', font)
  }

  function clearError() {
    error.value = null
  }

  return {
    settings,
    loading,
    saving,
    error,
    shopName,
    currency,
    fontPreset,
    badgePreset,
    primaryColor,
    ownerPhone,
    fetchSettings,
    updateSettings,
    applyTheme,
    clearError,
    FONT_LABELS,
    BADGE_LABELS
  }
})

// Color utility helpers
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!match) return null
  return {
    r: parseInt(match[1]!, 16),
    g: parseInt(match[2]!, 16),
    b: parseInt(match[3]!, 16)
  }
}

function lightenColor(hex: string, percent: number): string {
  const rgb = hexToRgb(hex)
  if (!rgb) return hex
  const r = Math.min(255, Math.round(rgb.r + (255 - rgb.r) * (percent / 100)))
  const g = Math.min(255, Math.round(rgb.g + (255 - rgb.g) * (percent / 100)))
  const b = Math.min(255, Math.round(rgb.b + (255 - rgb.b) * (percent / 100)))
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}

function darkenColor(hex: string, percent: number): string {
  const rgb = hexToRgb(hex)
  if (!rgb) return hex
  const r = Math.max(0, Math.round(rgb.r * (1 - percent / 100)))
  const g = Math.max(0, Math.round(rgb.g * (1 - percent / 100)))
  const b = Math.max(0, Math.round(rgb.b * (1 - percent / 100)))
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}
