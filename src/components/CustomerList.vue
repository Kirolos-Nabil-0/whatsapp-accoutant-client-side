<template>
  <div class="customer-list">
    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <LoadingSpinner />
    </div>

    <!-- Empty State -->
    <EmptyState
      v-else-if="!loading && customers.length === 0"
      title="لا توجد بيانات عملاء"
      subtitle="لم يتم العثور على أي عملاء. ابدأ باستخدام أوامر المحاسبة في واتساب لتسجيل المعاملات."
      :icon="peopleOutline"
    />

    <!-- Customer List -->
    <ion-list v-else class="customers-list">
      <ion-item-group v-if="customersWithDebt.length > 0">
        <ion-item-divider color="danger" class="section-divider">
          <ion-label>عملاء عليهم مبالغ ({{ customersWithDebt.length }})</ion-label>
        </ion-item-divider>

        <ion-item
          v-for="customer in customersWithDebt"
          :key="customer.id"
          button
          @click="$emit('select-customer', customer.id)"
          class="customer-item"
        >
          <ion-icon :icon="personOutline" slot="start" color="danger" />
          <ion-label>
            <h2 class="customer-phone">{{ formatPhone(customer.phone) }}</h2>
            <p class="customer-balance danger">
              {{ formatBalanceText(customer.balance.net, customer.balance.netDirection) }}
            </p>
          </ion-label>
          <ion-icon :icon="chevronForwardOutline" slot="end" color="medium" />
        </ion-item>
      </ion-item-group>

      <ion-item-group v-if="customersWithCredit.length > 0">
        <ion-item-divider color="success" class="section-divider">
          <ion-label>عملاء لهم مبالغ ({{ customersWithCredit.length }})</ion-label>
        </ion-item-divider>

        <ion-item
          v-for="customer in customersWithCredit"
          :key="customer.id"
          button
          @click="$emit('select-customer', customer.id)"
          class="customer-item"
        >
          <ion-icon :icon="personOutline" slot="start" color="success" />
          <ion-label>
            <h2 class="customer-phone">{{ formatPhone(customer.phone) }}</h2>
            <p class="customer-balance success">
              {{ formatBalanceText(customer.balance.net, customer.balance.netDirection) }}
            </p>
          </ion-label>
          <ion-icon :icon="chevronForwardOutline" slot="end" color="medium" />
        </ion-item>
      </ion-item-group>

      <ion-item-group v-if="customersEven.length > 0">
        <ion-item-divider color="medium" class="section-divider">
          <ion-label>حسابات متوازنة ({{ customersEven.length }})</ion-label>
        </ion-item-divider>

        <ion-item
          v-for="customer in customersEven"
          :key="customer.id"
          button
          @click="$emit('select-customer', customer.id)"
          class="customer-item"
        >
          <ion-icon :icon="personOutline" slot="start" color="medium" />
          <ion-label>
            <h2 class="customer-phone">{{ formatPhone(customer.phone) }}</h2>
            <p class="customer-balance even">
              {{ formatBalanceText(customer.balance.net, customer.balance.netDirection) }}
            </p>
          </ion-label>
          <ion-icon :icon="chevronForwardOutline" slot="end" color="medium" />
        </ion-item>
      </ion-item-group>
    </ion-list>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  IonList,
  IonItem,
  IonItemGroup,
  IonItemDivider,
  IonLabel,
  IonIcon
} from '@ionic/vue'
import { personOutline, chevronForwardOutline, peopleOutline } from 'ionicons/icons'
import { formatPhone, formatBalanceText } from '@/utils/formatters'
import { LoadingSpinner, EmptyState } from '@/components'
import type { CustomerWithBalance } from '@/stores/accounting'

interface Props {
  customers: CustomerWithBalance[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

defineEmits<{
  'select-customer': [customerId: string]
}>()

const customersWithDebt = computed(() =>
  props.customers.filter((c) => c.balance.netDirection === 'DEBIT')
)

const customersWithCredit = computed(() =>
  props.customers.filter((c) => c.balance.netDirection === 'CREDIT')
)

const customersEven = computed(() =>
  props.customers.filter((c) => c.balance.netDirection === 'EVEN')
)
</script>

<style scoped>
.customer-list {
  height: 100%;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  min-height: 200px;
}

.customers-list {
  background: transparent;
}

.section-divider {
  font-weight: 600;
  font-size: 0.9rem;
  margin-top: var(--ion-spacing-md);
}

.section-divider:first-child {
  margin-top: 0;
}

.customer-item {
  --padding-start: var(--ion-spacing-md);
  --padding-end: var(--ion-spacing-md);
  --inner-padding-end: 0;
  margin-bottom: 2px;
}

.customer-phone {
  font-weight: 600;
  font-size: 1rem;
  direction: ltr;
  text-align: right;
  margin-bottom: 4px;
}

.customer-balance {
  font-size: 0.9rem;
  font-weight: 500;
  margin-top: 4px;
}

.customer-balance.danger {
  color: var(--ion-color-danger);
}

.customer-balance.success {
  color: var(--ion-color-success);
}

.customer-balance.even {
  color: var(--ion-color-medium);
}

/* Light mode */
@media (prefers-color-scheme: light) {
  .customer-item {
    --background: #ffffff;
  }
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  .customer-item {
    --background: #1e1e1e;
  }

  .customer-phone {
    color: #e0e0e0;
  }
}
</style>
