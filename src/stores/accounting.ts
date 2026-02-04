/**
 * Accounting Store
 *
 * Manages accounting data including:
 * - Customer list with balances
 * - Transaction history
 * - Selected customer state
 * - Loading and error states
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { whatsappApi, type Customer, type Transaction, type CustomerBalance, type ApiError } from '@/api/whatsapp-api'

export interface CustomerWithBalance extends Customer {
  balance: CustomerBalance
}

export const useAccountingStore = defineStore('accounting', () => {
  // ============================================================
  // STATE
  // ============================================================

  const customers = ref<CustomerWithBalance[]>([])
  const selectedCustomerId = ref<string | null>(null)
  const transactions = ref<Transaction[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // ============================================================
  // GETTERS
  // ============================================================

  const selectedCustomer = computed(() => {
    if (!selectedCustomerId.value) return null
    return customers.value.find((c) => c.id === selectedCustomerId.value) || null
  })

  const hasCustomers = computed(() => customers.value.length > 0)

  const customersWithDebt = computed(() =>
    customers.value.filter((c) => c.balance.netDirection === 'DEBIT')
  )

  const customersWithCredit = computed(() =>
    customers.value.filter((c) => c.balance.netDirection === 'CREDIT')
  )

  const customersEven = computed(() =>
    customers.value.filter((c) => c.balance.netDirection === 'EVEN')
  )

  // ============================================================
  // ACTIONS
  // ============================================================

  /**
   * Fetch all customers with their balance information
   */
  async function fetchCustomers(): Promise<void> {
    loading.value = true
    error.value = null

    try {
      customers.value = await whatsappApi.getCustomers()
    } catch (err) {
      const apiError = err as ApiError
      error.value = apiError.message || 'فشل تحميل بيانات العملاء'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Fetch transactions for a specific customer
   */
  async function fetchCustomerTransactions(customerId: string): Promise<void> {
    loading.value = true
    error.value = null

    try {
      transactions.value = await whatsappApi.getCustomerTransactions(customerId)
    } catch (err) {
      const apiError = err as ApiError
      error.value = apiError.message || 'فشل تحميل المعاملات'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Refresh customer balance
   */
  async function refreshCustomerBalance(customerId: string): Promise<void> {
    try {
      const balance = await whatsappApi.getCustomerBalance(customerId)
      const customer = customers.value.find((c) => c.id === customerId)
      if (customer) {
        customer.balance = balance
      }
    } catch (err) {
      const apiError = err as ApiError
      error.value = apiError.message || 'فشل تحديث الرصيد'
      throw err
    }
  }

  /**
   * Select a customer to view their details
   */
  function selectCustomer(customerId: string | null): void {
    selectedCustomerId.value = customerId

    if (customerId) {
      // Automatically fetch transactions when selecting a customer
      fetchCustomerTransactions(customerId)
    } else {
      // Clear transactions when deselecting
      transactions.value = []
    }
  }

  /**
   * Refresh all data (customers and current transactions)
   */
  async function refresh(): Promise<void> {
    await fetchCustomers()

    if (selectedCustomerId.value) {
      await fetchCustomerTransactions(selectedCustomerId.value)
    }
  }

  /**
   * Clear error state
   */
  function clearError(): void {
    error.value = null
  }

  /**
   * Reset store state
   */
  function reset(): void {
    customers.value = []
    selectedCustomerId.value = null
    transactions.value = []
    loading.value = false
    error.value = null
  }

  /**
   * Format balance for display
   */
  function formatBalance(balance: CustomerBalance): string {
    if (balance.netDirection === 'EVEN') {
      return 'الحساب متوازن'
    }

    const amount = Math.abs(balance.net).toFixed(2)

    if (balance.netDirection === 'DEBIT') {
      return `عليه ${amount} جنيه`
    } else {
      return `له ${amount} جنيه`
    }
  }

  /**
   * Get transaction type in Arabic
   */
  function getTransactionTypeArabic(type: string): string {
    const types: Record<string, string> = {
      'CREDIT': 'له',
      'DEBIT': 'عليه',
      'PAYMENT_IN': 'تم دفع',
      'PAYMENT_OUT': 'تم تحويل'
    }
    return types[type] || type
  }

  // ============================================================
  // RETURN
  // ============================================================

  return {
    // State
    customers,
    selectedCustomerId,
    transactions,
    loading,
    error,

    // Getters
    selectedCustomer,
    hasCustomers,
    customersWithDebt,
    customersWithCredit,
    customersEven,

    // Actions
    fetchCustomers,
    fetchCustomerTransactions,
    refreshCustomerBalance,
    selectCustomer,
    refresh,
    clearError,
    reset,

    // Helpers
    formatBalance,
    getTransactionTypeArabic
  }
})
