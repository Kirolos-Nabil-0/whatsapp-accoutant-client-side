<template>
  <ion-page>
    <!-- Main Header -->
    <ion-header :class="['ion-no-border', 'app-header']">
      <ion-toolbar color="whatsapp">
        <ion-buttons slot="start">
          <ion-back-button
            v-if="selectedCustomerId"
            default-href="/accounting"
            @click.prevent="handleBack"
          />
          <ion-back-button v-else default-href="/dashboard" />
        </ion-buttons>
        <ion-title class="header-title">
          {{ selectedCustomerId ? 'تفاصيل العميل' : 'الحسابات' }}
        </ion-title>
        <ion-buttons slot="end">
          <ion-button @click="handleRefresh" :disabled="loading">
            <ion-icon :icon="refreshOutline" slot="icon-only" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>

      <!-- Customer Info Toolbar (when viewing transactions) -->
      <ion-toolbar v-if="selectedCustomer" color="light">
        <div class="customer-info">
          <div class="customer-phone">
            {{ formatPhone(selectedCustomer.phone) }}
          </div>
          <div
            class="customer-balance"
            :class="getBalanceColor(selectedCustomer.balance.netDirection)"
          >
            {{ formatBalanceText(selectedCustomer.balance.net, selectedCustomer.balance.netDirection) }}
          </div>
        </div>
      </ion-toolbar>
    </ion-header>

    <!-- Main Content -->
    <ion-content :fullscreen="true">
      <!-- Refresher -->
      <ion-refresher slot="fixed" @ionRefresh="handlePullRefresh">
        <ion-refresher-content />
      </ion-refresher>

      <!-- Error Alert -->
      <ion-card v-if="error" color="danger" class="error-card">
        <ion-card-content>
          <div class="error-content">
            <ion-icon :icon="alertCircleOutline" />
            <span>{{ error }}</span>
          </div>
          <ion-button
            size="small"
            fill="clear"
            color="light"
            @click="clearError"
          >
            إخفاء
          </ion-button>
        </ion-card-content>
      </ion-card>

      <div class="content-wrapper">
        <!-- Customer List View -->
        <CustomerList
          v-if="!selectedCustomerId"
          :customers="customers"
          :loading="loading"
          @select-customer="handleSelectCustomer"
        />

        <!-- Transaction List View -->
        <TransactionList
          v-else
          :transactions="transactions"
          :loading="loading"
        />

        <!-- Help Section (shown when no customer selected) -->
        <div v-if="!selectedCustomerId && !loading" class="help-section">
          <ion-card class="help-card">
            <ion-card-header>
              <ion-card-title>كيفية استخدام النظام</ion-card-title>
            </ion-card-header>
            <ion-card-content>
              <p class="help-text">
                استخدم الأوامر التالية مباشرة في محادثات واتساب لتسجيل المعاملات:
              </p>

              <ion-list class="commands-list">
                <ion-item lines="none">
                  <ion-label>
                    <h3>عليك [المبلغ] [ملاحظة]</h3>
                    <p>تسجيل دين على العميل</p>
                  </ion-label>
                </ion-item>

                <ion-item lines="none">
                  <ion-label>
                    <h3>ليك [المبلغ] [ملاحظة]</h3>
                    <p>تسجيل دين عليك للعميل</p>
                  </ion-label>
                </ion-item>

                <ion-item lines="none">
                  <ion-label>
                    <h3>تم دفع [المبلغ] [ملاحظة]</h3>
                    <p>تسجيل دفع من العميل</p>
                  </ion-label>
                </ion-item>

                <ion-item lines="none">
                  <ion-label>
                    <h3>تم استلام [المبلغ] [ملاحظة]</h3>
                    <p>تسجيل استلام مبلغ من العميل</p>
                  </ion-label>
                </ion-item>

                <ion-item lines="none">
                  <ion-label>
                    <h3>تم تحويل [المبلغ] [ملاحظة]</h3>
                    <p>تسجيل تحويل مبلغ للعميل</p>
                  </ion-label>
                </ion-item>

                <ion-item lines="none">
                  <ion-label>
                    <h3>كشف حساب</h3>
                    <p>عرض الرصيد الحالي</p>
                  </ion-label>
                </ion-item>

                <ion-item lines="none">
                  <ion-label>
                    <h3>تاريخ</h3>
                    <p>عرض ملخص آخر المعاملات</p>
                  </ion-label>
                </ion-item>

                <ion-item lines="none">
                  <ion-label>
                    <h3>تعديل [الرقم] [المبلغ] [ملاحظة]</h3>
                    <p>تعديل معاملة سابقة</p>
                  </ion-label>
                </ion-item>
              </ion-list>

              <div class="command-notes">
                <p class="note-text">
                  <strong>ملاحظة:</strong> تأكد من وضع مسافات بين الأمر والمبلغ والملاحظة
                </p>
                <p class="example-text">
                  مثال: <code>تم استلام 500 ثمن الشاشة</code>
                </p>
              </div>
            </ion-card-content>
          </ion-card>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonButton,
  IonBackButton,
  IonIcon,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonRefresher,
  IonRefresherContent,
  IonList,
  IonItem,
  IonLabel
} from '@ionic/vue'
import {
  refreshOutline,
  alertCircleOutline
} from 'ionicons/icons'
import { CustomerList, TransactionList } from '@/components'
import { useAccountingStore } from '@/stores/accounting'
import { formatPhone, formatBalanceText, getBalanceColor } from '@/utils/formatters'

const accountingStore = useAccountingStore()

// State
const refreshInterval = ref<number | null>(null)

// Computed
const customers = computed(() => accountingStore.customers)
const selectedCustomerId = computed(() => accountingStore.selectedCustomerId)
const selectedCustomer = computed(() => accountingStore.selectedCustomer)
const transactions = computed(() => accountingStore.transactions)
const loading = computed(() => accountingStore.loading)
const error = computed(() => accountingStore.error)

// Methods
async function handleRefresh() {
  try {
    await accountingStore.refresh()
  } catch (err) {
    // Error is handled by the store
    console.error('Failed to refresh:', err)
  }
}

async function handlePullRefresh(event: CustomEvent) {
  try {
    await accountingStore.refresh()
  } catch (err) {
    console.error('Failed to refresh:', err)
  } finally {
    const target = event.target as unknown as { complete?: () => void }
    target?.complete?.()
  }
}

function handleSelectCustomer(customerId: string) {
  accountingStore.selectCustomer(customerId)
}

function handleBack() {
  accountingStore.selectCustomer(null)
}

function clearError() {
  accountingStore.clearError()
}

// Lifecycle
onMounted(async () => {
  // Initial fetch
  try {
    await accountingStore.fetchCustomers()
  } catch (err) {
    console.error('Failed to fetch customers:', err)
  }

  // Auto-refresh every 30 seconds
  refreshInterval.value = window.setInterval(() => {
    accountingStore.refresh()
  }, 30000)
})

onUnmounted(() => {
  if (refreshInterval.value) {
    clearInterval(refreshInterval.value)
  }
})
</script>

<style scoped>
.app-header {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-title {
  font-weight: 700;
  font-size: 1.1rem;
}

.customer-info {
  padding: var(--ion-spacing-sm) var(--ion-spacing-md);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.customer-phone {
  font-size: 1rem;
  font-weight: 600;
  direction: ltr;
  text-align: right;
}

.customer-balance {
  font-size: 1rem;
  font-weight: 700;
}

.customer-balance.danger {
  color: var(--ion-color-danger);
}

.customer-balance.success {
  color: var(--ion-color-success);
}

.customer-balance.medium {
  color: var(--ion-color-medium);
}

.error-card {
  margin: var(--ion-spacing-md);
}

.error-content {
  display: flex;
  align-items: center;
  gap: var(--ion-spacing-sm);
  margin-bottom: var(--ion-spacing-sm);
}

.error-content ion-icon {
  font-size: 1.5rem;
}

.content-wrapper {
  padding: var(--ion-spacing-md);
}

.help-section {
  margin-top: var(--ion-spacing-xl);
}

.help-card {
  margin: 0;
}

.help-text {
  margin-bottom: var(--ion-spacing-md);
  color: var(--ion-color-medium);
}

.commands-list {
  background: transparent;
  padding: 0;
}

.commands-list ion-item {
  --padding-start: 0;
  --background: transparent;
  --inner-padding-end: 0;
  margin-bottom: var(--ion-spacing-sm);
}

.commands-list h3 {
  font-family: 'Courier New', monospace;
  direction: rtl;
  font-size: 0.95rem;
  margin-bottom: 4px;
}

.commands-list p {
  color: var(--ion-color-medium);
  font-size: 0.85rem;
  margin: 0;
}

.command-notes {
  margin-top: var(--ion-spacing-lg);
  padding: var(--ion-spacing-md);
  background: var(--ion-color-light);
  border-radius: 8px;
  border-right: 4px solid var(--ion-color-primary);
}

.note-text {
  margin: 0 0 var(--ion-spacing-sm) 0;
  font-size: 0.9rem;
  color: var(--ion-color-dark);
}

.example-text {
  margin: 0;
  font-size: 0.85rem;
  color: var(--ion-color-medium);
  direction: rtl;
}

.example-text code {
  background: rgba(var(--ion-color-primary-rgb), 0.1);
  padding: 2px 8px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
  color: var(--ion-color-primary);
}

/* Light mode */
@media (prefers-color-scheme: light) {
  ion-content {
    --background: #f5f5f5;
  }
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  ion-content {
    --background: #121212;
  }

  .customer-phone {
    color: #e0e0e0;
  }

  .help-text {
    color: #b0b0b0;
  }
}
</style>
