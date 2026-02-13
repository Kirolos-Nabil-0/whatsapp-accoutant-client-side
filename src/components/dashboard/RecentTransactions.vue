<template>
  <ion-card class="recent-card">
    <template v-if="loading">
      <ion-list>
        <ion-item v-for="i in 5" :key="i" class="skeleton-item">
          <ion-skeleton-text slot="start" :animated="true" class="skeleton-icon" />
          <ion-label>
            <ion-skeleton-text :animated="true" style="width: 50%; height: 16px;" />
            <ion-skeleton-text :animated="true" style="width: 70%; height: 12px;" />
          </ion-label>
          <ion-skeleton-text slot="end" :animated="true" style="width: 60px; height: 18px;" />
        </ion-item>
      </ion-list>
    </template>
    <template v-else-if="transactions.length === 0">
      <ion-card-content>
        <ion-text color="medium">
          <p class="empty-text">لا توجد معاملات حديثة</p>
        </ion-text>
      </ion-card-content>
    </template>
    <template v-else>
      <ion-list class="transactions-list">
        <ion-item
          v-for="(t, idx) in displayedTransactions"
          :key="t.id"
          button
          :detail="false"
          class="transaction-item"
          :style="{ animationDelay: `${idx * 50}ms` }"
          @click="$emit('tapTransaction', t)"
        >
          <div slot="start" class="type-icon" :class="`type-${t.type.toLowerCase()}`">
            <ion-icon :icon="typeIcon(t.type)" />
          </div>
          <ion-label>
            <h3 class="tx-name">{{ t.customerName || formatPhone(t.customerPhone || '') }}</h3>
            <p class="tx-meta">
              <TransactionTypeBadge :type="t.type" />
              <ion-note v-if="t.refNumber" class="tx-ref wa-mono">#{{ t.refNumber }}</ion-note>
            </p>
          </ion-label>
          <div slot="end" class="tx-end">
            <ion-text class="tx-amount" :class="`amount-${t.type.toLowerCase()}`">
              {{ formatCurrency(t.amount) }}
            </ion-text>
            <ion-note class="tx-time">{{ formatRelativeTime(t.createdAt) }}</ion-note>
          </div>
        </ion-item>
      </ion-list>
    </template>
  </ion-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { IonCard, IonCardContent, IonList, IonItem, IonLabel, IonIcon, IonSkeletonText, IonNote, IonText } from '@ionic/vue'
import { arrowDownOutline, arrowUpOutline, logInOutline, logOutOutline } from 'ionicons/icons'
import { formatCurrency, formatRelativeTime, formatPhone } from '@/utils/formatters'
import TransactionTypeBadge from '@/components/shared/TransactionTypeBadge.vue'
import type { Transaction } from '@/types'

interface RecentTransaction extends Transaction {
  customerName?: string
  customerPhone?: string
}

const props = defineProps<{
  transactions: RecentTransaction[]
  loading: boolean
}>()

defineEmits<{
  tapTransaction: [transaction: RecentTransaction]
}>()

const displayedTransactions = computed(() => props.transactions.slice(0, 10))

function typeIcon(type: string) {
  const icons: Record<string, string> = {
    DEBIT: arrowDownOutline,
    CREDIT: arrowUpOutline,
    PAYMENT_IN: logInOutline,
    PAYMENT_OUT: logOutOutline
  }
  return icons[type] || arrowDownOutline
}
</script>

<style scoped>
.recent-card {
  margin: 0;
  --background: var(--wa-surface);
  border-radius: var(--wa-radius-lg);
  box-shadow: var(--wa-shadow-sm);
  overflow: hidden;
}

.transactions-list {
  --background: transparent;
  padding: 0;
}

.skeleton-item {
  --background: transparent;
  --min-height: 64px;
}

.transaction-item {
  --background: transparent;
  --padding-start: var(--wa-space-4);
  --padding-end: var(--wa-space-4);
  --inner-padding-end: 0;
  --min-height: 64px;
  animation: wa-stagger-in 300ms var(--wa-ease-default) both;
}

.transaction-item:active {
  transform: scale(0.98);
}

.type-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.type-icon ion-icon { font-size: 18px; }

.type-debit { background: var(--wa-danger-bg); color: var(--wa-danger); }
.type-credit { background: var(--wa-success-bg); color: var(--wa-success); }
.type-payment_in { background: var(--wa-info-bg); color: var(--wa-info); }
.type-payment_out { background: var(--wa-warning-bg); color: var(--wa-warning); }

.tx-name {
  font-size: var(--wa-text-base);
  font-weight: var(--wa-font-medium);
  color: var(--wa-text-primary);
  margin: 0;
}

.tx-meta {
  display: flex;
  align-items: center;
  gap: var(--wa-space-2);
  margin-top: var(--wa-space-1);
}

.tx-ref {
  font-size: var(--wa-text-xs);
}

.tx-end {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}

.tx-amount {
  font-size: var(--wa-text-sm);
  font-weight: var(--wa-font-bold);
  font-feature-settings: 'tnum';
}

.amount-debit { color: var(--wa-danger); }
.amount-credit { color: var(--wa-success); }
.amount-payment_in { color: var(--wa-info); }
.amount-payment_out { color: var(--wa-warning); }

.tx-time {
  font-size: var(--wa-text-xs);
}

.empty-text {
  text-align: center;
  padding: var(--wa-space-8);
  font-size: var(--wa-text-sm);
  margin: 0;
}

.skeleton-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  flex-shrink: 0;
}

@keyframes wa-stagger-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
