<template>
  <div class="summary-cards-scroll">
    <template v-if="loading">
      <ion-card v-for="i in 4" :key="i" class="summary-card skeleton-card">
        <ion-card-content>
          <ion-skeleton-text :animated="true" style="width: 24px; height: 24px; border-radius: 50%;" />
          <ion-skeleton-text :animated="true" style="width: 60%; height: 12px;" />
          <ion-skeleton-text :animated="true" style="width: 80%; height: 20px;" />
          <ion-skeleton-text :animated="true" style="width: 40%; height: 12px;" />
        </ion-card-content>
      </ion-card>
    </template>
    <template v-else>
      <ion-card
        v-for="(card, idx) in cards"
        :key="card.key"
        class="summary-card"
        :style="{ animationDelay: `${idx * 80}ms` }"
      >
        <ion-card-content>
          <div class="card-icon-row">
            <div class="card-icon" :style="{ background: card.iconBg }">
              <ion-icon :icon="card.icon" :style="{ color: card.iconColor }" />
            </div>
            <ion-note class="card-label">{{ card.label }}</ion-note>
          </div>
          <ion-text :style="{ color: card.valueColor }">
            <h2 class="card-value">{{ card.value }}</h2>
          </ion-text>
          <ion-note class="card-subtitle">{{ card.subtitle }}</ion-note>
        </ion-card-content>
      </ion-card>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { IonCard, IonCardContent, IonIcon, IonSkeletonText, IonNote, IonText } from '@ionic/vue'
import { peopleOutline, arrowDownCircleOutline, arrowUpCircleOutline, walletOutline } from 'ionicons/icons'
import { formatCurrency } from '@/utils/formatters'
import type { BalanceDirection } from '@/types'

const props = defineProps<{
  totalCustomers: number
  totalDebt: number
  totalCredit: number
  netBalance: number
  netDirection: BalanceDirection
  loading: boolean
}>()

const directionLabel = computed(() => {
  if (props.netDirection === 'DEBIT') return 'عليهم'
  if (props.netDirection === 'CREDIT') return 'لهم'
  return 'متوازن'
})

const directionColor = computed(() => {
  if (props.netDirection === 'DEBIT') return 'var(--wa-danger)'
  if (props.netDirection === 'CREDIT') return 'var(--wa-success)'
  return 'var(--wa-text-tertiary)'
})

const cards = computed(() => [
  {
    key: 'customers',
    icon: peopleOutline,
    iconBg: 'var(--wa-info-bg)',
    iconColor: 'var(--wa-info)',
    label: 'العملاء',
    value: String(props.totalCustomers),
    valueColor: 'var(--wa-text-primary)',
    subtitle: 'عميل'
  },
  {
    key: 'debt',
    icon: arrowDownCircleOutline,
    iconBg: 'var(--wa-danger-bg)',
    iconColor: 'var(--wa-danger)',
    label: 'إجمالي الديون',
    value: formatCurrency(props.totalDebt),
    valueColor: 'var(--wa-danger)',
    subtitle: 'عليهم'
  },
  {
    key: 'credit',
    icon: arrowUpCircleOutline,
    iconBg: 'var(--wa-success-bg)',
    iconColor: 'var(--wa-success)',
    label: 'إجمالي الأرصدة',
    value: formatCurrency(props.totalCredit),
    valueColor: 'var(--wa-success)',
    subtitle: 'لهم'
  },
  {
    key: 'net',
    icon: walletOutline,
    iconBg: props.netDirection === 'DEBIT' ? 'var(--wa-danger-bg)' : props.netDirection === 'CREDIT' ? 'var(--wa-success-bg)' : 'var(--wa-surface-secondary)',
    iconColor: directionColor.value,
    label: 'صافي الرصيد',
    value: formatCurrency(Math.abs(props.netBalance)),
    valueColor: directionColor.value,
    subtitle: directionLabel.value
  }
])
</script>

<style scoped>
.summary-cards-scroll {
  display: flex;
  gap: var(--wa-space-3);
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  padding: var(--wa-space-4);
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}

.summary-cards-scroll::-webkit-scrollbar {
  display: none;
}

.summary-card {
  scroll-snap-align: start;
  flex: 0 0 150px;
  min-width: 150px;
  margin: 0;
  --background: var(--wa-surface);
  border-radius: var(--wa-radius-lg);
  box-shadow: var(--wa-shadow-sm);
  animation: wa-slide-up 400ms var(--wa-ease-default) both;
}

.summary-card ion-card-content {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-2);
  padding: var(--wa-space-4);
}

.skeleton-card {
  animation: none;
}

.card-icon-row {
  display: flex;
  align-items: center;
  gap: var(--wa-space-2);
}

.card-icon {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-icon ion-icon {
  font-size: 16px;
}

.card-label {
  font-size: var(--wa-text-xs);
  font-weight: var(--wa-font-semibold);
}

.card-value {
  font-size: var(--wa-text-base);
  font-weight: var(--wa-font-bold);
  font-feature-settings: 'tnum';
  line-height: var(--wa-leading-tight);
  margin: 0;
}

.card-subtitle {
  font-size: var(--wa-text-xs);
}

@media (min-width: 768px) {
  .summary-card { flex: 1 1 0; min-width: 0; }
  .summary-cards-scroll { overflow-x: visible; }
}
</style>
