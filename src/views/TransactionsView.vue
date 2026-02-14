<template>
  <ion-page>
    <PageHeader title="المعاملات">
      <template #end-buttons>
        <StatusBadge :status="connectionDisplayStatus" size="md" :show-label="false" />
      </template>
    </PageHeader>

    <ion-content :fullscreen="true">
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh">
        <ion-refresher-content />
      </ion-refresher>

      <TransactionFilters
        v-model:types="activeTypeFilters"
        v-model:date-range="activeDateRange"
      />

      <!-- Active Filter Chips -->
      <div v-if="hasActiveFilters" class="active-filters page-content">
        <ion-chip
          v-for="chip in activeFilterChips"
          :key="chip.key"
          @click="removeFilter(chip.key)"
        >
          <ion-label>{{ chip.label }}</ion-label>
          <ion-icon :icon="closeCircle" />
        </ion-chip>
        <ion-button fill="clear" size="small" @click="clearAllFilters">
          مسح الكل
        </ion-button>
      </div>

      <div class="page-content">
        <!-- Loading -->
        <template v-if="accountingStore.loading && accountingStore.allTransactions.length === 0">
          <ion-list>
            <ion-item v-for="i in 8" :key="i" class="tx-skeleton-item">
              <ion-skeleton-text slot="start" :animated="true" style="width: 36px; height: 36px; border-radius: 50%;" />
              <ion-label>
                <ion-skeleton-text :animated="true" style="width: 50%; height: 16px;" />
                <ion-skeleton-text :animated="true" style="width: 70%; height: 12px;" />
              </ion-label>
              <ion-skeleton-text slot="end" :animated="true" style="width: 60px; height: 18px;" />
            </ion-item>
          </ion-list>
        </template>

        <!-- Empty -->
        <EmptyState
          v-else-if="!accountingStore.loading && filteredTransactions.length === 0"
          :icon="receiptOutline"
          :title="hasActiveFilters ? 'لا توجد معاملات مطابقة' : 'لا توجد معاملات'"
          :subtitle="hasActiveFilters ? 'جرب تغيير الفلاتر' : 'ابدأ بتسجيل المعاملات من واتساب'"
          :action-text="hasActiveFilters ? 'مسح الفلاتر' : undefined"
          @action="clearAllFilters"
        />

        <!-- Transaction List -->
        <template v-else>
          <ion-list class="transactions-list">
            <TransactionCard
              v-for="(t, idx) in displayedTransactions"
              :key="t.id"
              :transaction="t"
              :show-customer="true"
              :style="{ animationDelay: `${Math.min(idx, 10) * 50}ms` }"
              class="stagger-item"
              @tap="openTransactionActions(t)"
            />
          </ion-list>
        </template>

        <ion-infinite-scroll
          @ionInfinite="loadMore"
          threshold="100px"
          :disabled="!hasMore"
        >
          <ion-infinite-scroll-content loading-text="جاري التحميل..." />
        </ion-infinite-scroll>
      </div>

      <ion-fab slot="fixed" vertical="bottom" horizontal="start">
        <ion-fab-button @click="showTransactionForm = true" aria-label="إضافة معاملة">
          <ion-icon :icon="addOutline" />
        </ion-fab-button>
      </ion-fab>
    </ion-content>

    <ion-action-sheet
      :is-open="showActionSheet"
      :header="actionSheetHeader"
      :buttons="actionSheetButtons"
      @did-dismiss="showActionSheet = false"
    />

    <TransactionForm
      :is-open="showTransactionForm"
      :edit-transaction="editingTransaction"
      @close="closeForm"
      @saved="handleTransactionSaved"
    />
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage, IonContent, IonRefresher, IonRefresherContent,
  IonList, IonItem, IonLabel,
  IonFab, IonFabButton, IonIcon, IonButton, IonChip,
  IonInfiniteScroll, IonInfiniteScrollContent,
  IonActionSheet, IonSkeletonText, alertController, toastController
} from '@ionic/vue'
import { addOutline, receiptOutline, closeCircle } from 'ionicons/icons'
import { formatTransactionType } from '@/utils/formatters'
import { whatsappApi } from '@/api/whatsapp-api'
import { useAccountingStore } from '@/stores/accounting'
import { useConnectionStore } from '@/stores/connection'
import PageHeader from '@/components/shared/PageHeader.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import EmptyState from '@/components/shared/EmptyState.vue'
import TransactionCard from '@/components/transactions/TransactionCard.vue'
import TransactionFilters from '@/components/transactions/TransactionFilters.vue'
import TransactionForm from '@/components/transactions/TransactionForm.vue'
import type { Transaction, TransactionType } from '@/types'

const router = useRouter()
const accountingStore = useAccountingStore()
const connectionStore = useConnectionStore()

const activeTypeFilters = ref<TransactionType[]>([])
const activeDateRange = ref<'all' | 'today' | 'week' | 'month'>('all')
const displayLimit = ref(20)
const showTransactionForm = ref(false)
const editingTransaction = ref<Transaction | null>(null)
const showActionSheet = ref(false)
const selectedTransaction = ref<Transaction | null>(null)

const connectionDisplayStatus = computed(() => {
  if (connectionStore.isConnected) return 'connected' as const
  if (connectionStore.reconnecting || connectionStore.connectionStatus === 'qr_ready' || connectionStore.connectionStatus === 'connecting') return 'connecting' as const
  return 'disconnected' as const
})

const hasActiveFilters = computed(() =>
  activeTypeFilters.value.length > 0 || activeDateRange.value !== 'all'
)

const activeFilterChips = computed(() => {
  const chips: Array<{ key: string; label: string }> = []
  for (const t of activeTypeFilters.value) {
    chips.push({ key: `type:${t}`, label: formatTransactionType(t) })
  }
  if (activeDateRange.value !== 'all') {
    const labels: Record<string, string> = { today: 'اليوم', week: 'هذا الأسبوع', month: 'هذا الشهر' }
    chips.push({ key: 'date', label: labels[activeDateRange.value] || '' })
  }
  return chips
})

const filteredTransactions = computed(() => {
  let list = accountingStore.allTransactions
    .map(t => {
      const cid = t.customer?.id || t.customerId
      const customer = t.customer || accountingStore.customers.find(c => c.id === cid)
      return {
        ...t,
        customerId: cid,
        customerName: customer?.name || undefined,
        customerPhone: customer?.phone || undefined
      }
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  if (activeTypeFilters.value.length > 0) {
    list = list.filter(t => activeTypeFilters.value.includes(t.type))
  }

  if (activeDateRange.value !== 'all') {
    const now = new Date()
    let cutoff: Date
    if (activeDateRange.value === 'today') {
      cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    } else if (activeDateRange.value === 'week') {
      cutoff = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    } else {
      cutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    }
    list = list.filter(t => new Date(t.createdAt) >= cutoff)
  }

  return list
})

const displayedTransactions = computed(() => filteredTransactions.value.slice(0, displayLimit.value))
const hasMore = computed(() => displayedTransactions.value.length < filteredTransactions.value.length)

const actionSheetHeader = computed(() => {
  if (!selectedTransaction.value) return ''
  return `معاملة #${selectedTransaction.value.refNumber}`
})

const actionSheetButtons = computed(() => [
  {
    text: 'عرض العميل',
    handler: () => {
      if (selectedTransaction.value) {
        const cid = selectedTransaction.value.customer?.id || selectedTransaction.value.customerId
        router.push(`/customers/${cid}`)
      }
    }
  },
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

function loadMore(event: CustomEvent) {
  displayLimit.value += 20
  ;(event.target as HTMLIonInfiniteScrollElement).complete()
}

function removeFilter(key: string) {
  if (key === 'date') {
    activeDateRange.value = 'all'
  } else if (key.startsWith('type:')) {
    const type = key.replace('type:', '') as TransactionType
    activeTypeFilters.value = activeTypeFilters.value.filter(t => t !== type)
  }
}

function clearAllFilters() {
  activeTypeFilters.value = []
  activeDateRange.value = 'all'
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
            await accountingStore.fetchAllTransactions()
            await accountingStore.fetchCustomers()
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
  await Promise.all([
    accountingStore.fetchAllTransactions(),
    accountingStore.fetchCustomers()
  ])
}
</script>

<style scoped>
.active-filters {
  display: flex;
  align-items: center;
  gap: var(--wa-space-2);
  flex-wrap: wrap;
  padding-top: var(--wa-space-2);
  padding-bottom: var(--wa-space-2);
}

ion-chip {
  --background: var(--wa-surface-secondary);
  --color: var(--wa-text-secondary);
  font-size: var(--wa-text-sm);
}

.transactions-list {
  --background: transparent;
  padding: 0;
}

.stagger-item {
  animation: wa-stagger-in 300ms var(--wa-ease-default) both;
}

@keyframes wa-stagger-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

ion-fab-button {
  --background: var(--wa-primary);
  --background-hover: var(--wa-primary-dark);
  --box-shadow: var(--wa-shadow-lg);
  --color: var(--wa-primary-contrast);
}

.tx-skeleton-item {
  --background: var(--wa-surface);
  --min-height: 64px;
}
</style>
