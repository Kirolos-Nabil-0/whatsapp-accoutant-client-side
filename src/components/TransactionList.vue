<template>
  <div class="transaction-list">
    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <LoadingSpinner />
    </div>

    <!-- Empty State -->
    <EmptyState
      v-else-if="!loading && transactions.length === 0"
      title="لا توجد معاملات"
      subtitle="لم يتم العثور على أي معاملات لهذا العميل."
      :icon="receiptOutline"
    />

    <!-- Transaction List -->
    <ion-list v-else class="transactions-list">
      <ion-item
        v-for="transaction in sortedTransactions"
        :key="transaction.id"
        class="transaction-item"
        :class="{ deleted: transaction.deletedAt }"
      >
        <ion-icon
          :icon="getTransactionIcon(transaction.type)"
          slot="start"
          :color="getTransactionColor(transaction.type)"
        />

        <ion-label>
          <div class="transaction-header">
            <h2 class="transaction-type">
              {{ formatTransactionType(transaction.type) }}
            </h2>
            <p class="transaction-ref">
              #{{ transaction.refNumber }}
            </p>
          </div>

          <div class="transaction-details">
            <p class="transaction-amount" :class="getTransactionColor(transaction.type)">
              {{ formatCurrency(transaction.amount) }}
            </p>
            <p v-if="transaction.note" class="transaction-note">
              {{ transaction.note }}
            </p>
          </div>

          <div class="transaction-footer">
            <p class="transaction-date">
              {{ formatRelativeTime(transaction.createdAt) }}
            </p>
            <p class="transaction-balance">
              الرصيد: {{ formatCurrency(transaction.balanceAfter) }}
            </p>
          </div>

          <ion-badge v-if="transaction.deletedAt" color="danger" class="deleted-badge">
            محذوف
          </ion-badge>
        </ion-label>
      </ion-item>
    </ion-list>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  IonBadge
} from '@ionic/vue'
import {
  receiptOutline,
  arrowUpCircleOutline,
  arrowDownCircleOutline,
  cashOutline,
  walletOutline
} from 'ionicons/icons'
import {
  formatCurrency,
  formatRelativeTime,
  formatTransactionType,
  getTransactionColor
} from '@/utils/formatters'
import { LoadingSpinner, EmptyState } from '@/components'
import type { Transaction } from '@/api/types'

interface Props {
  transactions: Transaction[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

const sortedTransactions = computed(() => {
  return [...props.transactions].sort((a, b) => {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })
})

function getTransactionIcon(type: string): string {
  const icons: Record<string, string> = {
    'CREDIT': arrowUpCircleOutline,     // Shop owes customer
    'DEBIT': arrowDownCircleOutline,    // Customer owes shop
    'PAYMENT_IN': cashOutline,          // Payment received
    'PAYMENT_OUT': walletOutline        // Payment sent
  }
  return icons[type] || receiptOutline
}
</script>

<style scoped>
.transaction-list {
  height: 100%;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  min-height: 200px;
}

.transactions-list {
  background: transparent;
}

.transaction-item {
  --padding-start: var(--ion-spacing-md);
  --padding-end: var(--ion-spacing-md);
  margin-bottom: 8px;
  position: relative;
}

.transaction-item.deleted {
  opacity: 0.5;
}

.transaction-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.transaction-type {
  font-weight: 600;
  font-size: 1rem;
  margin: 0;
}

.transaction-ref {
  font-size: 0.85rem;
  color: var(--ion-color-medium);
  font-family: monospace;
  direction: ltr;
  margin: 0;
}

.transaction-details {
  margin-bottom: 8px;
}

.transaction-amount {
  font-size: 1.1rem;
  font-weight: 700;
  margin: 4px 0;
  direction: rtl;
}

.transaction-amount.danger {
  color: var(--ion-color-danger);
}

.transaction-amount.success {
  color: var(--ion-color-success);
}

.transaction-amount.primary {
  color: var(--ion-color-primary);
}

.transaction-amount.warning {
  color: var(--ion-color-warning);
}

.transaction-note {
  font-size: 0.9rem;
  color: var(--ion-color-medium);
  margin: 4px 0;
  font-style: italic;
}

.transaction-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.transaction-date {
  font-size: 0.85rem;
  color: var(--ion-color-medium);
  margin: 0;
}

.transaction-balance {
  font-size: 0.85rem;
  color: var(--ion-color-medium);
  font-weight: 500;
  margin: 0;
}

.deleted-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  font-size: 0.7rem;
}

/* Light mode */
@media (prefers-color-scheme: light) {
  .transaction-item {
    --background: #ffffff;
  }
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  .transaction-item {
    --background: #1e1e1e;
  }

  .transaction-type {
    color: #e0e0e0;
  }
}
</style>
