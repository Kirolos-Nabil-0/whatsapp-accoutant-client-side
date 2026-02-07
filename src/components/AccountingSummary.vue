<template>
  <ion-card class="accounting-summary-card">
    <ion-card-header>
      <ion-card-title>ملخص الحسابات</ion-card-title>
    </ion-card-header>

    <ion-card-content>
      <!-- Loading State -->
      <div v-if="loading" class="loading-state">
        <LoadingSpinner />
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="error-state">
        <ion-icon :icon="alertCircleOutline" color="danger" class="error-icon" />
        <p class="error-message">{{ error }}</p>
        <ion-button fill="outline" size="small" @click="handleRetry">
          <ion-icon slot="start" :icon="refreshOutline" />
          إعادة المحاولة
        </ion-button>
      </div>

      <!-- Summary Content -->
      <div v-else>
        <!-- Total Customers -->
        <div class="summary-item total-customers">
          <div class="summary-icon-wrapper">
            <ion-icon :icon="peopleOutline" color="primary" class="summary-icon" />
          </div>
          <div class="summary-details">
            <h3 class="summary-label">إجمالي العملاء</h3>
            <p class="summary-value">{{ totalCustomers }}</p>
          </div>
        </div>

        <!-- Customers with Debt -->
        <div class="summary-item debt-summary">
          <div class="summary-icon-wrapper">
            <ion-icon :icon="arrowDownCircleOutline" color="danger" class="summary-icon" />
          </div>
          <div class="summary-details">
            <h3 class="summary-label">عملاء عليهم</h3>
            <p class="summary-value">{{ debtCustomersCount }} عميل</p>
            <p class="summary-amount danger">{{ formatCurrency(totalDebt) }}</p>
          </div>
        </div>

        <!-- Customers with Credit -->
        <div class="summary-item credit-summary">
          <div class="summary-icon-wrapper">
            <ion-icon :icon="arrowUpCircleOutline" color="success" class="summary-icon" />
          </div>
          <div class="summary-details">
            <h3 class="summary-label">عملاء لهم</h3>
            <p class="summary-value">{{ creditCustomersCount }} عميل</p>
            <p class="summary-amount success">{{ formatCurrency(totalCredit) }}</p>
          </div>
        </div>

        <!-- View All Button -->
        <ion-button
          expand="block"
          fill="outline"
          color="primary"
          @click="goToAccounting"
          class="view-all-button"
        >
          <ion-icon slot="start" :icon="receiptOutline" />
          عرض جميع الحسابات
        </ion-button>
      </div>
    </ion-card-content>
  </ion-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonIcon,
  IonButton
} from '@ionic/vue'
import {
  peopleOutline,
  arrowDownCircleOutline,
  arrowUpCircleOutline,
  receiptOutline,
  alertCircleOutline,
  refreshOutline
} from 'ionicons/icons'
import { useAccountingStore } from '@/stores/accounting'
import { formatCurrency } from '@/utils/formatters'
import { LoadingSpinner } from '@/components'

const router = useRouter()
const accountingStore = useAccountingStore()

const loading = computed(() => accountingStore.loading)
const error = computed(() => accountingStore.error)

const totalCustomers = computed(() => accountingStore.customers.length)

const debtCustomersCount = computed(() => accountingStore.customersWithDebt.length)

const creditCustomersCount = computed(() => accountingStore.customersWithCredit.length)

const totalDebt = computed(() => {
  return accountingStore.customersWithDebt.reduce(
    (sum, customer) => sum + Math.abs(customer.balance.net),
    0
  )
})

const totalCredit = computed(() => {
  return accountingStore.customersWithCredit.reduce(
    (sum, customer) => sum + Math.abs(customer.balance.net),
    0
  )
})

function goToAccounting() {
  router.push('/accounting')
}

function handleRetry() {
  accountingStore.fetchCustomers()
}
</script>

<style scoped>
.accounting-summary-card {
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  margin-bottom: var(--ion-spacing-md);
  overflow: hidden;
}

.loading-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}

.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--ion-spacing-lg);
  text-align: center;
  min-height: 200px;
}

.error-icon {
  font-size: 48px;
  margin-bottom: var(--ion-spacing-md);
}

.error-message {
  color: var(--ion-color-danger);
  margin-bottom: var(--ion-spacing-md);
  font-size: 0.95rem;
}

.summary-item {
  display: flex;
  align-items: center;
  padding: var(--ion-spacing-md);
  border-radius: 12px;
  margin-bottom: var(--ion-spacing-sm);
  background: rgba(var(--ion-color-light-rgb), 0.3);
}

.summary-item:last-of-type {
  margin-bottom: var(--ion-spacing-md);
}

.summary-icon-wrapper {
  margin-left: var(--ion-spacing-md);
  flex-shrink: 0;
}

.summary-icon {
  font-size: 32px;
}

.summary-details {
  flex: 1;
}

.summary-label {
  font-size: 0.9rem;
  color: var(--ion-color-medium);
  margin: 0 0 4px 0;
  font-weight: 500;
}

.summary-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--ion-color-dark);
  margin: 0;
}

.summary-amount {
  font-size: 1rem;
  font-weight: 600;
  margin: 4px 0 0 0;
}

.summary-amount.danger {
  color: var(--ion-color-danger);
}

.summary-amount.success {
  color: var(--ion-color-success);
}

.view-all-button {
  --border-radius: 12px;
  --border-width: 2px;
  height: 48px;
  font-weight: 600;
  margin-top: var(--ion-spacing-sm);
}

/* Specific styling for each summary type */
.total-customers {
  background: rgba(var(--ion-color-primary-rgb), 0.08);
}

.debt-summary {
  background: rgba(var(--ion-color-danger-rgb), 0.06);
}

.credit-summary {
  background: rgba(var(--ion-color-success-rgb), 0.06);
}

/* Light mode */
@media (prefers-color-scheme: light) {
  .accounting-summary-card {
    --background: #ffffff;
  }

  .summary-value {
    color: #1a1a1a;
  }
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  .accounting-summary-card {
    --background: #1e1e1e;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.5);
  }

  ion-card-header {
    --color: #ffffff;
  }

  ion-card-title {
    color: #ffffff;
  }

  .summary-item {
    background: rgba(255, 255, 255, 0.05);
  }

  .summary-value {
    color: #ffffff;
  }

  .total-customers {
    background: rgba(var(--ion-color-primary-rgb), 0.15);
  }

  .debt-summary {
    background: rgba(var(--ion-color-danger-rgb), 0.12);
  }

  .credit-summary {
    background: rgba(var(--ion-color-success-rgb), 0.12);
  }
}
</style>
