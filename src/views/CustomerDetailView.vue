<template>
  <ion-page>
    <PageHeader
      :title="customerName"
      :show-back-button="true"
      back-href="/customers"
    />

    <ion-content :fullscreen="true">
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh">
        <ion-refresher-content />
      </ion-refresher>

      <template v-if="loading && !customer">
        <ion-card class="profile-card">
          <ion-card-content class="profile-skeleton">
            <ion-skeleton-text :animated="true" style="width: 56px; height: 56px; border-radius: 50%;" />
            <ion-skeleton-text :animated="true" style="width: 50%; height: 20px;" />
            <ion-skeleton-text :animated="true" style="width: 30%; height: 14px;" />
            <ion-skeleton-text :animated="true" style="width: 60%; height: 28px;" />
          </ion-card-content>
        </ion-card>
      </template>

      <template v-else-if="customer">
        <ion-card class="profile-card">
          <ion-card-content class="customer-profile">
            <AvatarInitial :name="customer.name" :phone="customer.phone" size="lg" />
            <ion-text>
              <h2 class="customer-name">{{ customer.name || 'عميل' }}</h2>
            </ion-text>
            <ion-note class="customer-phone" dir="ltr">{{ formatPhone(customer.phone) }}</ion-note>
            <BalanceDisplay
              :amount="customer.balance.net"
              :direction="customer.balance.netDirection"
              size="lg"
            />
            <div class="balance-breakdown">
              <ion-text color="danger" class="breakdown-item">عليه: {{ formatCurrency(customer.balance.debit) }}</ion-text>
              <span class="breakdown-divider">|</span>
              <ion-text color="success" class="breakdown-item">له: {{ formatCurrency(customer.balance.credit) }}</ion-text>
            </div>
          </ion-card-content>
        </ion-card>

        <CustomerActions
          :phone="customer.phone"
          @send-message="openWhatsApp"
          @add-transaction="showTransactionForm = true"
          @call="callCustomer"
        />

        <div class="page-content transactions-section">
          <ion-list-header>
            <ion-label>سجل المعاملات</ion-label>
          </ion-list-header>
          <template v-if="accountingStore.loading && accountingStore.transactions.length === 0">
            <ion-list>
              <ion-item v-for="i in 5" :key="i" class="tx-skeleton-item">
                <ion-skeleton-text slot="start" :animated="true" style="width: 36px; height: 36px; border-radius: 50%;" />
                <ion-label>
                  <ion-skeleton-text :animated="true" style="width: 50%; height: 16px;" />
                  <ion-skeleton-text :animated="true" style="width: 70%; height: 12px;" />
                </ion-label>
                <ion-skeleton-text slot="end" :animated="true" style="width: 60px; height: 18px;" />
              </ion-item>
            </ion-list>
          </template>
          <EmptyState
            v-else-if="!accountingStore.loading && accountingStore.transactions.length === 0"
            :icon="receiptOutline"
            title="لا توجد معاملات"
            subtitle="لا توجد معاملات لهذا العميل بعد"
          />
          <template v-else>
            <ion-list class="transactions-list">
              <TransactionCard
                v-for="t in accountingStore.transactions"
                :key="t.id"
                :transaction="t"
                :show-customer="false"
                @tap="openTransactionActions(t)"
              />
            </ion-list>
          </template>
        </div>
      </template>
    </ion-content>

    <ion-action-sheet
      :is-open="showActionSheet"
      :header="actionSheetHeader"
      :buttons="actionSheetButtons"
      @did-dismiss="showActionSheet = false"
    />

    <TransactionForm
      :is-open="showTransactionForm"
      :customer-id="customerId"
      :edit-transaction="editingTransaction"
      @close="closeForm"
      @saved="handleTransactionSaved"
    />
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  IonPage, IonContent, IonRefresher, IonRefresherContent,
  IonCard, IonCardContent, IonList, IonListHeader, IonItem, IonLabel,
  IonText, IonNote,
  IonActionSheet, IonSkeletonText, alertController, toastController
} from '@ionic/vue'
import { receiptOutline } from 'ionicons/icons'
import { formatPhone, formatCurrency } from '@/utils/formatters'
import { whatsappApi } from '@/api/whatsapp-api'
import { useAccountingStore } from '@/stores/accounting'
import PageHeader from '@/components/shared/PageHeader.vue'
import AvatarInitial from '@/components/shared/AvatarInitial.vue'
import BalanceDisplay from '@/components/shared/BalanceDisplay.vue'
import EmptyState from '@/components/shared/EmptyState.vue'
import CustomerActions from '@/components/customers/CustomerActions.vue'
import TransactionCard from '@/components/transactions/TransactionCard.vue'
import TransactionForm from '@/components/transactions/TransactionForm.vue'
import type { Transaction } from '@/types'

const route = useRoute()
const accountingStore = useAccountingStore()

const customerId = computed(() => route.params.id as string)
const loading = ref(false)
const showTransactionForm = ref(false)
const editingTransaction = ref<Transaction | null>(null)
const showActionSheet = ref(false)
const selectedTransaction = ref<Transaction | null>(null)

const customer = computed(() =>
  accountingStore.customers.find(c => c.id === customerId.value) || null
)

const customerName = computed(() => customer.value?.name || 'عميل')

const actionSheetHeader = computed(() => {
  if (!selectedTransaction.value) return ''
  return `معاملة #${selectedTransaction.value.refNumber}`
})

const actionSheetButtons = computed(() => [
  {
    text: 'تعديل',
    handler: () => {
      editingTransaction.value = selectedTransaction.value
      showTransactionForm.value = true
    }
  },
  {
    text: 'حذف',
    role: 'destructive' as const,
    handler: () => handleDelete()
  },
  {
    text: 'إلغاء',
    role: 'cancel' as const
  }
])

async function loadData() {
  loading.value = true
  try {
    if (!accountingStore.hasCustomers) {
      await accountingStore.fetchCustomers()
    }
    accountingStore.selectCustomer(customerId.value)
  } finally {
    loading.value = false
  }
}

onMounted(loadData)

watch(customerId, () => {
  if (customerId.value) loadData()
})

async function handleRefresh(event: CustomEvent) {
  try {
    await accountingStore.fetchCustomers()
    await accountingStore.fetchCustomerTransactions(customerId.value)
    if (customer.value) {
      await accountingStore.refreshCustomerBalance(customerId.value)
    }
  } finally {
    (event.target as HTMLIonRefresherElement).complete()
  }
}

function openTransactionActions(t: Transaction) {
  selectedTransaction.value = t
  showActionSheet.value = true
}

async function handleDelete() {
  if (!selectedTransaction.value) return
  const alert = await alertController.create({
    header: 'تأكيد الحذف',
    message: 'هل أنت متأكد من حذف هذه المعاملة؟',
    buttons: [
      { text: 'إلغاء', role: 'cancel' },
      {
        text: 'حذف',
        role: 'destructive',
        handler: async () => {
          try {
            await whatsappApi.deleteTransaction(selectedTransaction.value!.id)
            await accountingStore.fetchCustomerTransactions(customerId.value)
            await accountingStore.refreshCustomerBalance(customerId.value)
            const toast = await toastController.create({
              message: 'تم حذف المعاملة',
              duration: 2500,
              position: 'top',
              color: 'success',
              buttons: [{ text: 'حسناً', role: 'cancel' }]
            })
            await toast.present()
          } catch {
            const toast = await toastController.create({
              message: 'فشل حذف المعاملة',
              duration: 4000,
              position: 'top',
              color: 'danger',
              buttons: [{ text: 'حسناً', role: 'cancel' }]
            })
            await toast.present()
          }
        }
      }
    ]
  })
  await alert.present()
}

function closeForm() {
  showTransactionForm.value = false
  editingTransaction.value = null
}

async function handleTransactionSaved() {
  await accountingStore.fetchCustomerTransactions(customerId.value)
  await accountingStore.refreshCustomerBalance(customerId.value)
  await accountingStore.fetchCustomers()
}

function openWhatsApp() {
  if (!customer.value) return
  const phone = customer.value.phone.replace(/\D/g, '')
  window.open(`https://wa.me/${phone}`, '_blank')
}

function callCustomer() {
  if (!customer.value) return
  window.open(`tel:${customer.value.phone}`, '_self')
}
</script>

<style scoped>
.profile-card {
  margin: 0;
  --background: var(--wa-surface);
  border-radius: 0 0 var(--wa-radius-2xl) var(--wa-radius-2xl);
  box-shadow: var(--wa-shadow-sm);
}

.customer-profile {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: var(--wa-space-8) var(--wa-space-4) var(--wa-space-6);
}

.profile-skeleton {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wa-space-3);
  padding: var(--wa-space-8) var(--wa-space-4);
}

.customer-name {
  font-size: var(--wa-text-xl);
  font-weight: var(--wa-font-bold);
  color: var(--wa-text-primary);
  margin: var(--wa-space-3) 0 var(--wa-space-1);
}

.customer-phone {
  font-size: var(--wa-text-sm);
  direction: ltr;
  margin-bottom: var(--wa-space-4);
}

.balance-breakdown {
  display: flex;
  gap: var(--wa-space-3);
  margin-top: var(--wa-space-3);
  font-size: var(--wa-text-sm);
}

.breakdown-divider { color: var(--wa-border); }

.transactions-section {
  padding-top: var(--wa-space-4);
}

.transactions-list {
  --background: transparent;
  padding: 0;
}

.tx-skeleton-item {
  --background: var(--wa-surface);
  --min-height: 64px;
}
</style>
