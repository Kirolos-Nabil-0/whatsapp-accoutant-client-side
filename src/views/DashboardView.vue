<template>
  <ion-page>
    <PageHeader title="الرئيسية">
      <template #end-buttons>
        <StatusBadge :status="connectionDisplayStatus" size="md" :show-label="false" />
      </template>
    </PageHeader>

    <ion-content :fullscreen="true">
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh">
        <ion-refresher-content />
      </ion-refresher>

      <SummaryCards
        :total-customers="accountingStore.customers.length"
        :total-debt="accountingStore.totalDebt"
        :total-credit="accountingStore.totalCredit"
        :net-balance="accountingStore.netBalance"
        :net-direction="accountingStore.netDirection"
        :loading="accountingStore.loading"
      />

      <ion-list-header>
        <ion-label>الاتجاه الشهري</ion-label>
      </ion-list-header>
      <div class="page-content">
        <TrendChart
          :transactions="accountingStore.allTransactions"
          :loading="accountingStore.loading"
        />
      </div>

      <ion-list-header>
        <ion-label>آخر المعاملات</ion-label>
        <ion-button fill="clear" size="small" router-link="/transactions">
          عرض الكل
        </ion-button>
      </ion-list-header>
      <div class="page-content">
        <RecentTransactions
          :transactions="recentTransactions"
          :loading="accountingStore.loading"
          @tap-transaction="goToCustomer"
        />
      </div>

      <ion-fab slot="fixed" vertical="bottom" horizontal="start">
        <ion-fab-button @click="showTransactionForm = true" aria-label="إضافة معاملة">
          <ion-icon :icon="addOutline" />
        </ion-fab-button>
      </ion-fab>
    </ion-content>

    <TransactionForm
      :is-open="showTransactionForm"
      @close="showTransactionForm = false"
      @saved="handleTransactionSaved"
    />
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage, IonContent, IonRefresher, IonRefresherContent,
  IonFab, IonFabButton, IonIcon, IonButton, IonListHeader, IonLabel
} from '@ionic/vue'
import { addOutline } from 'ionicons/icons'
import { useAccountingStore } from '@/stores/accounting'
import { useConnectionStore } from '@/stores/connection'
import PageHeader from '@/components/shared/PageHeader.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import SummaryCards from '@/components/dashboard/SummaryCards.vue'
import TrendChart from '@/components/dashboard/TrendChart.vue'
import RecentTransactions from '@/components/dashboard/RecentTransactions.vue'
import TransactionForm from '@/components/transactions/TransactionForm.vue'
import type { Transaction } from '@/types'

const router = useRouter()
const accountingStore = useAccountingStore()
const connectionStore = useConnectionStore()

const showTransactionForm = ref(false)

const connectionDisplayStatus = computed(() => {
  if (connectionStore.isConnected) return 'connected' as const
  if (connectionStore.reconnecting || connectionStore.connectionStatus === 'qr_ready' || connectionStore.connectionStatus === 'connecting') return 'connecting' as const
  return 'disconnected' as const
})

const recentTransactions = computed(() => {
  const txs = [...accountingStore.allTransactions]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10)

  return txs.map(t => {
    const cid = t.customer?.id || t.customerId
    const customer = t.customer || accountingStore.customers.find(c => c.id === cid)
    return {
      ...t,
      customerId: cid,
      customerName: customer?.name || undefined,
      customerPhone: customer?.phone || undefined
    }
  })
})

onMounted(async () => {
  if (!accountingStore.hasCustomers) {
    await accountingStore.fetchCustomers()
  }
  await accountingStore.fetchAllTransactions()
})

async function handleRefresh(event: CustomEvent) {
  try {
    await Promise.all([
      accountingStore.fetchCustomers(),
      accountingStore.fetchAllTransactions()
    ])
  } finally {
    (event.target as HTMLIonRefresherElement).complete()
  }
}

function goToCustomer(transaction: Transaction) {
  const cid = transaction.customer?.id || transaction.customerId
  router.push(`/customers/${cid}`)
}

async function handleTransactionSaved() {
  await Promise.all([
    accountingStore.fetchCustomers(),
    accountingStore.fetchAllTransactions()
  ])
}
</script>

<style scoped>
ion-fab-button {
  --background: var(--wa-primary);
  --background-hover: var(--wa-primary-dark);
  --box-shadow: var(--wa-shadow-lg);
  --color: var(--wa-primary-contrast);
}

ion-list-header {
  margin-top: var(--wa-space-4);
}
</style>
