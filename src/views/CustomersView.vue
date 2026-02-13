<template>
  <ion-page>
    <PageHeader title="العملاء">
      <template #end-buttons>
        <StatusBadge :status="connectionDisplayStatus" size="md" :show-label="false" />
      </template>
    </PageHeader>

    <ion-content :fullscreen="true">
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh">
        <ion-refresher-content />
      </ion-refresher>

      <CustomerSearch
        v-model:search="searchQuery"
        v-model:filter="activeFilter"
        :counts="filterCounts"
      />

      <div class="page-content">
        <!-- Loading Skeleton -->
        <template v-if="accountingStore.loading && !accountingStore.hasCustomers">
          <ion-list>
            <ion-item v-for="i in 6" :key="i" class="skeleton-item">
              <ion-skeleton-text slot="start" :animated="true" class="skeleton-avatar" />
              <ion-label>
                <ion-skeleton-text :animated="true" style="width: 60%; height: 16px;" />
                <ion-skeleton-text :animated="true" style="width: 40%; height: 12px;" />
              </ion-label>
              <ion-skeleton-text slot="end" :animated="true" style="width: 80px; height: 16px;" />
            </ion-item>
          </ion-list>
        </template>

        <!-- Empty State -->
        <EmptyState
          v-else-if="!accountingStore.loading && filteredCustomers.length === 0 && !searchQuery"
          :icon="peopleOutline"
          title="لا توجد بيانات عملاء"
          subtitle="ابدأ باستخدام أوامر المحاسبة في واتساب لتسجيل المعاملات"
        />

        <!-- No Search Results -->
        <EmptyState
          v-else-if="!accountingStore.loading && filteredCustomers.length === 0 && searchQuery"
          :icon="searchOutline"
          title="لا توجد نتائج"
          subtitle="جرب البحث بكلمات مختلفة"
          action-text="مسح البحث"
          @action="searchQuery = ''"
        />

        <!-- Customer List -->
        <template v-else>
          <ion-list class="customer-list">
            <CustomerCard
              v-for="(customer, idx) in displayedCustomers"
              :key="customer.id"
              :customer="customer"
              :style="{ animationDelay: `${Math.min(idx, 10) * 50}ms` }"
              class="stagger-item"
              @click="openCustomerDetail(customer.id)"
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
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage, IonContent, IonRefresher, IonRefresherContent,
  IonList, IonItem, IonLabel,
  IonInfiniteScroll, IonInfiniteScrollContent, IonSkeletonText
} from '@ionic/vue'
import { peopleOutline, searchOutline } from 'ionicons/icons'
import { useAccountingStore } from '@/stores/accounting'
import { useConnectionStore } from '@/stores/connection'
import PageHeader from '@/components/shared/PageHeader.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import EmptyState from '@/components/shared/EmptyState.vue'
import CustomerSearch from '@/components/customers/CustomerSearch.vue'
import CustomerCard from '@/components/customers/CustomerCard.vue'

const router = useRouter()
const accountingStore = useAccountingStore()
const connectionStore = useConnectionStore()

const searchQuery = ref('')
const activeFilter = ref<'all' | 'debit' | 'credit' | 'even'>('all')
const displayLimit = ref(20)

const connectionDisplayStatus = computed(() => {
  if (connectionStore.isConnected) return 'connected' as const
  if (connectionStore.reconnecting || connectionStore.connectionStatus === 'qr_ready' || connectionStore.connectionStatus === 'connecting') return 'connecting' as const
  return 'disconnected' as const
})

const filteredCustomers = computed(() => {
  let list = accountingStore.customers

  if (activeFilter.value !== 'all') {
    const dirMap: Record<string, string> = { debit: 'DEBIT', credit: 'CREDIT', even: 'EVEN' }
    const dir = dirMap[activeFilter.value]
    list = list.filter(c => c.balance.netDirection === dir)
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.trim().toLowerCase()
    list = list.filter(c =>
      (c.name && c.name.toLowerCase().includes(q)) ||
      c.phone.includes(q)
    )
  }

  return list
})

const filterCounts = computed(() => ({
  all: accountingStore.customers.length,
  debit: accountingStore.customersWithDebt.length,
  credit: accountingStore.customersWithCredit.length,
  even: accountingStore.customersEven.length
}))

const displayedCustomers = computed(() => filteredCustomers.value.slice(0, displayLimit.value))
const hasMore = computed(() => displayedCustomers.value.length < filteredCustomers.value.length)

onMounted(async () => {
  if (!accountingStore.hasCustomers) {
    await accountingStore.fetchCustomers()
  }
})

async function handleRefresh(event: CustomEvent) {
  try {
    await accountingStore.fetchCustomers()
  } finally {
    (event.target as HTMLIonRefresherElement).complete()
  }
}

function loadMore(event: CustomEvent) {
  displayLimit.value += 20
  ;(event.target as HTMLIonInfiniteScrollElement).complete()
}

function openCustomerDetail(id: string) {
  router.push(`/customers/${id}`)
}
</script>

<style scoped>
.customer-list {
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

.skeleton-item {
  --background: var(--wa-surface);
  --min-height: 72px;
}

.skeleton-avatar {
  width: 40px;
  height: 40px;
  border-radius: var(--wa-radius-full);
  flex-shrink: 0;
}
</style>
