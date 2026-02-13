<template>
  <ion-card class="preview-card">
    <ion-card-header>
      <ion-card-title class="section-title">معاينة الإيصال</ion-card-title>
      <ion-note class="preview-hint">هذه معاينة لشكل الإيصال الذي يتم إرساله عبر واتساب</ion-note>
    </ion-card-header>
    <ion-card-content>
      <div ref="wrapperRef" class="preview-wrapper" :style="wrapperStyle">
        <div ref="receiptRef" class="receipt" dir="rtl" :style="receiptTransform">

          <!-- HEADER -->
          <div class="r-header" :style="headerStyle">
            <div class="r-badge" :class="`r-badge--${badgePreset}`" :style="badgeContainerStyle">
              <span class="r-badge__text" :style="badgeTextStyle">{{ shopName }}</span>
            </div>
            <div class="r-header__title">كشف حساب</div>
          </div>

          <!-- BODY -->
          <div class="r-body">
            <!-- Customer -->
            <div class="r-customer">
              <div class="r-customer__name">{{ SAMPLE.customer.name }}</div>
              <div class="r-customer__phone" dir="ltr">{{ SAMPLE.customer.phone }}</div>
            </div>

            <!-- Divider -->
            <svg class="r-divider" viewBox="0 0 300 16" preserveAspectRatio="xMidYMid meet">
              <line x1="0" y1="8" x2="108" y2="8" :stroke="primaryColor" stroke-opacity="0.3" stroke-width="1"/>
              <path d="M116,8 L121,3 L126,8 L121,13 Z" :fill="primaryColor" fill-opacity="0.3"/>
              <path d="M133,8 L140,1 L147,8 L140,15 Z" :fill="primaryColor" fill-opacity="0.5"/>
              <path d="M153,8 L160,1 L167,8 L160,15 Z" :fill="primaryColor" fill-opacity="0.5"/>
              <path d="M174,8 L179,3 L184,8 L179,13 Z" :fill="primaryColor" fill-opacity="0.3"/>
              <line x1="192" y1="8" x2="300" y2="8" :stroke="primaryColor" stroke-opacity="0.3" stroke-width="1"/>
            </svg>

            <!-- Transactions -->
            <div class="r-transactions">
              <div
                v-for="(tx, i) in SAMPLE.transactions"
                :key="tx.id"
                class="r-tx"
                :class="{ 'r-tx--last': i === SAMPLE.transactions.length - 1 }"
              >
                <div class="r-tx__ref" :style="{ color: primaryColor + '8F' }">#{{ tx.refNumber }}</div>
                <div class="r-tx__info">
                  <span class="r-tx__type" :style="{ color: TX_META[tx.type].color }">{{ TX_META[tx.type].label }}</span>
                  <span v-if="tx.note" class="r-tx__note">{{ tx.note }}</span>
                </div>
                <div class="r-tx__amounts" dir="ltr">
                  <span class="r-tx__amount">{{ TX_META[tx.type].sign }}{{ tx.amount.toLocaleString('en-US') }}</span>
                  <span class="r-tx__date">{{ fmtDate(tx.createdAt) }}</span>
                </div>
              </div>
            </div>

            <!-- Count Badge -->
            <div class="r-count-wrap">
              <span class="r-count" :style="{ background: primaryColor }">
                {{ SAMPLE.transactions.length }} معامله
              </span>
            </div>

            <!-- Divider -->
            <svg class="r-divider" viewBox="0 0 300 16" preserveAspectRatio="xMidYMid meet">
              <line x1="0" y1="8" x2="108" y2="8" :stroke="primaryColor" stroke-opacity="0.3" stroke-width="1"/>
              <path d="M116,8 L121,3 L126,8 L121,13 Z" :fill="primaryColor" fill-opacity="0.3"/>
              <path d="M133,8 L140,1 L147,8 L140,15 Z" :fill="primaryColor" fill-opacity="0.5"/>
              <path d="M153,8 L160,1 L167,8 L160,15 Z" :fill="primaryColor" fill-opacity="0.5"/>
              <path d="M174,8 L179,3 L184,8 L179,13 Z" :fill="primaryColor" fill-opacity="0.3"/>
              <line x1="192" y1="8" x2="300" y2="8" :stroke="primaryColor" stroke-opacity="0.3" stroke-width="1"/>
            </svg>

            <!-- Summary Grid -->
            <div class="r-summary">
              <div class="r-summary__card">
                <div class="r-summary__label">عليك</div>
                <div class="r-summary__value" style="color: #c62828">{{ SAMPLE.balance.debit.toLocaleString('en-US') }}</div>
              </div>
              <div class="r-summary__card">
                <div class="r-summary__label">ليك</div>
                <div class="r-summary__value" style="color: #2e7d32">{{ SAMPLE.balance.credit.toLocaleString('en-US') }}</div>
              </div>
            </div>

            <!-- Net Balance -->
            <div class="r-net">
              <div class="r-net__label">الصافي</div>
              <div class="r-net__amount" :style="{ color: primaryColor }">
                {{ SAMPLE.balance.net.toLocaleString('en-US') }}
              </div>
              <div class="r-net__currency">
                {{ currency }} ({{ DIRECTION_LABELS[SAMPLE.balance.netDirection] }})
              </div>
            </div>
          </div>

          <!-- FOOTER -->
          <div class="r-footer">{{ shopName }}</div>

        </div>
      </div>
    </ion-card-content>
  </ion-card>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonNote } from '@ionic/vue'
import { useSettingsStore } from '@/stores/settings'
import type { FontPreset } from '@/types'

const settingsStore = useSettingsStore()

// ── Sample Data (from spec) ──────────────────────────────────────────
const SAMPLE = {
  transactions: [
    { id: '1', refNumber: 1, type: 'DEBIT' as const, amount: 1500, note: 'شاشه سامسونج', balanceAfter: 1500, createdAt: '2026-02-10T10:00:00Z' },
    { id: '2', refNumber: 2, type: 'PAYMENT_IN' as const, amount: 500, note: 'كاش', balanceAfter: 1000, createdAt: '2026-02-11T14:30:00Z' },
    { id: '3', refNumber: 3, type: 'CREDIT' as const, amount: 200, note: 'مرتجع كفر', balanceAfter: 800, createdAt: '2026-02-12T09:15:00Z' },
  ],
  balance: { credit: 200, debit: 800, net: 800, netDirection: 'DEBIT' as const },
  customer: { name: 'أحمد محمد', phone: '201234567890' },
}

// ── Transaction metadata ─────────────────────────────────────────────
type TxType = 'CREDIT' | 'DEBIT' | 'PAYMENT_IN' | 'PAYMENT_OUT'
const TX_META: Record<TxType, { label: string; color: string; sign: string }> = {
  CREDIT:      { label: 'ليك',      color: '#2e7d32', sign: '+' },
  DEBIT:       { label: 'عليك',     color: '#c62828', sign: '+' },
  PAYMENT_IN:  { label: 'تم دفع',   color: '#1565c0', sign: '-' },
  PAYMENT_OUT: { label: 'تم تحويل', color: '#e65100', sign: '-' },
}

const DIRECTION_LABELS: Record<string, string> = {
  CREDIT: 'ليك',
  DEBIT: 'عليك',
  EVEN: 'متساوي',
}

// ── Font presets (receipt-specific, matches backend rendering) ────────
const FONT_CONFIG: Record<FontPreset, { family: string; weight: number; spacing: string }> = {
  modern:  { family: "'Cairo'",      weight: 800, spacing: '0.02em' },
  classic: { family: "'Amiri'",      weight: 700, spacing: '0.04em' },
  rounded: { family: "'Tajawal'",    weight: 800, spacing: '0.01em' },
  minimal: { family: "'El Messiri'", weight: 700, spacing: '0.06em' },
}

// ── Store-driven settings ────────────────────────────────────────────
const shopName    = computed(() => settingsStore.shopName)
const currency    = computed(() => settingsStore.currency)
const primaryColor = computed(() => settingsStore.primaryColor)
const fontPreset  = computed(() => settingsStore.fontPreset)
const badgePreset = computed(() => settingsStore.badgePreset)

// ── Helpers ──────────────────────────────────────────────────────────
function darkenHex(hex: string, amount = 15): string {
  const num = parseInt(hex.replace('#', ''), 16)
  const r = Math.min(255, Math.max(0, (num >> 16) - amount))
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) - amount))
  const b = Math.min(255, Math.max(0, (num & 0xff) - amount))
  return `#${(1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1)}`
}

function fmtDate(iso: string): string {
  const d = new Date(iso)
  return `${d.getDate()}/${d.getMonth() + 1}`
}

// ── Computed styles ──────────────────────────────────────────────────
const headerStyle = computed(() => ({
  background: `linear-gradient(135deg, ${primaryColor.value}, ${darkenHex(primaryColor.value)})`,
}))

const badgeContainerStyle = computed(() => {
  const c = primaryColor.value
  switch (badgePreset.value) {
    case 'circle':
      return { background: c, color: '#fff', width: '130px', height: '130px', borderRadius: '50%' }
    case 'banner':
      return { background: c, color: '#fff', clipPath: 'polygon(10% 0%, 90% 0%, 100% 50%, 90% 100%, 10% 100%, 0% 50%)', padding: '14px 52px' }
    case 'underline':
      return { color: '#fff', borderBottom: '4px solid rgba(255,255,255,0.8)', paddingBottom: '8px', background: 'transparent' }
    case 'rounded-rect':
    default:
      return { background: c, color: '#fff', borderRadius: '14px', padding: '10px 40px' }
  }
})

const badgeTextStyle = computed(() => {
  const cfg = FONT_CONFIG[fontPreset.value]
  return {
    fontFamily: `${cfg.family}, sans-serif`,
    fontWeight: cfg.weight,
    letterSpacing: cfg.spacing,
    fontSize: badgePreset.value === 'circle' ? '22px' : '28px',
  }
})

// ── Scaling (fit receipt to container width) ─────────────────────────
const RECEIPT_WIDTH = 420
const wrapperRef = ref<HTMLElement>()
const receiptRef = ref<HTMLElement>()
const scale = ref(1)
const nativeHeight = ref(0)

const receiptTransform = computed(() => ({
  transform: `scale(${scale.value})`,
  transformOrigin: 'top center',
}))

const wrapperStyle = computed(() => ({
  height: nativeHeight.value ? `${nativeHeight.value * scale.value}px` : 'auto',
}))

function measure() {
  if (!wrapperRef.value || !receiptRef.value) return
  const containerWidth = wrapperRef.value.clientWidth
  scale.value = Math.min(1, containerWidth / RECEIPT_WIDTH)
  nativeHeight.value = receiptRef.value.scrollHeight
}

let resizeHandler: (() => void) | null = null

onMounted(() => {
  resizeHandler = measure
  nextTick(measure)
  window.addEventListener('resize', resizeHandler)
})

onUnmounted(() => {
  if (resizeHandler) window.removeEventListener('resize', resizeHandler)
})

watch([shopName, fontPreset, badgePreset], () => nextTick(measure))
</script>

<style scoped>
/* ── Card wrapper ──────────────────────────────────────── */
.preview-card {
  margin-bottom: var(--wa-space-6);
}
.preview-card ion-card-header {
  padding-bottom: var(--wa-space-2);
}
.section-title {
  font-size: var(--wa-text-lg);
  font-weight: var(--wa-font-bold);
}
.preview-hint {
  display: block;
  font-size: var(--wa-text-sm);
  margin-top: var(--wa-space-1);
}

/* ── Preview wrapper ───────────────────────────────────── */
.preview-wrapper {
  display: flex;
  justify-content: center;
  overflow: hidden;
  padding: 8px 0 16px;
}

/* ── Receipt (fixed 420px, self-contained palette) ─────── */
.receipt {
  width: 420px;
  background: #fffefa;
  border-radius: 16px;
  overflow: hidden;
  box-shadow:
    0 1px 3px rgba(42, 37, 34, 0.06),
    0 8px 24px rgba(42, 37, 34, 0.04);
  font-family: -apple-system, 'Segoe UI', Tahoma, 'Noto Sans Arabic', 'Geeza Pro', Arial, sans-serif;
  color: #2a2522;
  line-height: 1.5;
}

/* ── Header ────────────────────────────────────────────── */
.r-header {
  padding: 28px 24px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.r-header__title {
  color: rgba(255, 255, 255, 0.9);
  font-size: 16px;
  font-weight: 500;
  letter-spacing: 0.02em;
}

/* ── Badge ─────────────────────────────────────────────── */
.r-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}
.r-badge__text {
  white-space: nowrap;
}

/* ── Body ──────────────────────────────────────────────── */
.r-body {
  padding: 24px;
}

/* ── Customer ──────────────────────────────────────────── */
.r-customer {
  text-align: center;
  margin-bottom: 16px;
}
.r-customer__name {
  font-size: 18px;
  font-weight: 700;
  color: #2a2522;
  margin-bottom: 4px;
}
.r-customer__phone {
  font-size: 14px;
  color: #8a8078;
  font-family: 'Courier New', monospace;
}

/* ── Geometric divider SVG ─────────────────────────────── */
.r-divider {
  display: block;
  width: 100%;
  height: 16px;
  margin: 16px 0;
}

/* ── Transactions ──────────────────────────────────────── */
.r-transactions {
  margin: 8px 0 16px;
}
.r-tx {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f0ece7;
}
.r-tx--last {
  border-bottom: none;
}
.r-tx__ref {
  font-family: 'Courier New', monospace;
  font-size: 11px;
  font-weight: 600;
  min-width: 24px;
  padding-top: 2px;
}
.r-tx__info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.r-tx__type {
  font-size: 13px;
  font-weight: 700;
}
.r-tx__note {
  font-size: 11px;
  color: #a09890;
}
.r-tx__amounts {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}
.r-tx__amount {
  font-size: 14px;
  font-weight: 700;
  color: #2a2522;
}
.r-tx__date {
  font-size: 10px;
  color: #b5ada5;
}

/* ── Count badge ───────────────────────────────────────── */
.r-count-wrap {
  text-align: center;
  margin: 12px 0;
}
.r-count {
  display: inline-block;
  padding: 4px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  color: #fff;
}

/* ── Summary grid ──────────────────────────────────────── */
.r-summary {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin: 16px 0;
}
.r-summary__card {
  background: #faf8f5;
  border-radius: 12px;
  padding: 16px;
  text-align: center;
}
.r-summary__label {
  font-size: 13px;
  color: #8a8078;
  margin-bottom: 4px;
}
.r-summary__value {
  font-size: 24px;
  font-weight: 700;
}

/* ── Net balance ───────────────────────────────────────── */
.r-net {
  text-align: center;
  margin: 16px 0 8px;
}
.r-net__label {
  font-size: 14px;
  color: #8a8078;
  margin-bottom: 4px;
}
.r-net__amount {
  font-size: 36px;
  font-weight: 700;
  line-height: 1.2;
}
.r-net__currency {
  font-size: 14px;
  color: #8a8078;
  margin-top: 2px;
}

/* ── Footer ────────────────────────────────────────────── */
.r-footer {
  text-align: center;
  padding: 16px 24px 20px;
  border-top: 1px solid #f0ece7;
  font-size: 13px;
  color: #a09890;
}
</style>
