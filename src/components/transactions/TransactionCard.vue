<template>
  <ion-item
    button
    :detail="false"
    class="transaction-item"
    :class="{ 'is-deleted': !!transaction.deletedAt }"
    :aria-label="`${typeLabel} ${formatCurrency(transaction.amount)}`"
    @click="$emit('tap', transaction)"
  >
    <div slot="start" class="type-icon" :class="`type-${transaction.type.toLowerCase()}`">
      <ion-icon :icon="typeIcon" />
    </div>
    <ion-label>
      <h2 v-if="showCustomer" class="tx-name">
        {{ transaction.customerName || formatPhone(transaction.customerPhone || '') }}
      </h2>
      <h2 v-else class="tx-name">{{ typeLabel }}</h2>
      <p class="tx-meta">
        <TransactionTypeBadge v-if="showCustomer" :type="transaction.type" />
        <ion-note v-if="transaction.refNumber" class="tx-ref wa-mono">#{{ transaction.refNumber }}</ion-note>
        <ion-note class="tx-time">{{ formatRelativeTime(transaction.createdAt) }}</ion-note>
      </p>
      <p v-if="transaction.note" class="tx-note">{{ transaction.note }}</p>
      <p v-if="!showCustomer && transaction.balanceAfter != null" class="tx-balance">
        الرصيد: {{ formatCurrency(transaction.balanceAfter) }}
      </p>
    </ion-label>
    <ion-text slot="end" class="tx-amount" :class="`amount-${transaction.type.toLowerCase()}`">
      {{ formatCurrency(transaction.amount) }}
    </ion-text>
    <ion-badge v-if="transaction.deletedAt" color="danger" class="deleted-badge">محذوف</ion-badge>
  </ion-item>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { IonItem, IonLabel, IonIcon, IonNote, IonText, IonBadge } from '@ionic/vue'
import { arrowDownOutline, arrowUpOutline, logInOutline, logOutOutline } from 'ionicons/icons'
import { formatCurrency, formatRelativeTime, formatPhone, formatTransactionType } from '@/utils/formatters'
import TransactionTypeBadge from '@/components/shared/TransactionTypeBadge.vue'
import type { Transaction } from '@/types'

interface TransactionWithCustomer extends Transaction {
  customerName?: string
  customerPhone?: string
}

const props = defineProps<{
  transaction: TransactionWithCustomer
  showCustomer: boolean
}>()

defineEmits<{
  tap: [transaction: TransactionWithCustomer]
}>()

const typeLabel = computed(() => formatTransactionType(props.transaction.type))

const typeIcon = computed(() => {
  const icons: Record<string, string> = {
    DEBIT: arrowDownOutline,
    CREDIT: arrowUpOutline,
    PAYMENT_IN: logInOutline,
    PAYMENT_OUT: logOutOutline
  }
  return icons[props.transaction.type] || arrowDownOutline
})
</script>

<style scoped>
.transaction-item {
  --background: var(--wa-surface);
  --padding-start: var(--wa-space-4);
  --padding-end: var(--wa-space-4);
  --inner-padding-end: 0;
  --min-height: 64px;
  --border-color: var(--wa-border-light);
  position: relative;
}

.transaction-item:active {
  transform: scale(0.98);
}

.transaction-item.is-deleted {
  opacity: 0.5;
}

.type-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 2px;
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
  flex-wrap: wrap;
}

.tx-ref {
  font-size: var(--wa-text-xs);
}

.tx-time {
  font-size: var(--wa-text-xs);
}

.tx-note {
  font-size: var(--wa-text-sm);
  color: var(--wa-text-secondary);
  margin: var(--wa-space-1) 0 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tx-balance {
  font-size: var(--wa-text-sm);
  color: var(--wa-text-secondary);
  margin: var(--wa-space-1) 0 0;
  font-feature-settings: 'tnum';
}

.tx-amount {
  font-size: var(--wa-text-base);
  font-weight: var(--wa-font-bold);
  font-feature-settings: 'tnum';
  flex-shrink: 0;
}

.amount-debit { color: var(--wa-danger); }
.amount-credit { color: var(--wa-success); }
.amount-payment_in { color: var(--wa-info); }
.amount-payment_out { color: var(--wa-warning); }

.deleted-badge {
  position: absolute;
  top: var(--wa-space-2);
  left: var(--wa-space-2);
  font-size: var(--wa-text-xs);
  font-weight: var(--wa-font-semibold);
  padding: 2px var(--wa-space-2);
  border-radius: var(--wa-radius-xs);
}
</style>
