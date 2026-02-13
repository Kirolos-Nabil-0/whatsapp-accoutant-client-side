import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { whatsappApi } from '@/api/whatsapp-api'
import type { Transaction, CustomerBalance, ApiError, CustomerWithBalance } from '@/types'

export type { CustomerWithBalance }

export const useAccountingStore = defineStore('accounting', () => {
  const customers = ref<CustomerWithBalance[]>([])
  const selectedCustomerId = ref<string | null>(null)
  const transactions = ref<Transaction[]>([])
  const allTransactions = ref<Transaction[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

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

  const totalDebt = computed(() =>
    customersWithDebt.value.reduce((sum, c) => sum + Math.abs(c.balance.net), 0)
  )

  const totalCredit = computed(() =>
    customersWithCredit.value.reduce((sum, c) => sum + Math.abs(c.balance.net), 0)
  )

  const netBalance = computed(() => totalCredit.value - totalDebt.value)

  const netDirection = computed(() => {
    if (netBalance.value > 0) return 'CREDIT' as const
    if (netBalance.value < 0) return 'DEBIT' as const
    return 'EVEN' as const
  })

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

  async function fetchAllTransactions(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      allTransactions.value = await whatsappApi.getTransactions()
    } catch (err) {
      const apiError = err as ApiError
      error.value = apiError.message || 'فشل تحميل المعاملات'
      throw err
    } finally {
      loading.value = false
    }
  }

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

  function selectCustomer(customerId: string | null): void {
    selectedCustomerId.value = customerId
    if (customerId) {
      fetchCustomerTransactions(customerId)
    } else {
      transactions.value = []
    }
  }

  async function refresh(): Promise<void> {
    await fetchCustomers()
    if (selectedCustomerId.value) {
      await fetchCustomerTransactions(selectedCustomerId.value)
    }
  }

  function clearError(): void {
    error.value = null
  }

  function reset(): void {
    customers.value = []
    selectedCustomerId.value = null
    transactions.value = []
    allTransactions.value = []
    loading.value = false
    error.value = null
  }

  function formatBalance(balance: CustomerBalance): string {
    if (balance.netDirection === 'EVEN') return 'الحساب متوازن'
    const amount = Math.abs(balance.net).toFixed(2)
    if (balance.netDirection === 'DEBIT') return `عليه ${amount} جنيه`
    return `له ${amount} جنيه`
  }

  function getTransactionTypeArabic(type: string): string {
    const types: Record<string, string> = {
      'CREDIT': 'له',
      'DEBIT': 'عليه',
      'PAYMENT_IN': 'تم دفع',
      'PAYMENT_OUT': 'تم تحويل'
    }
    return types[type] || type
  }

  return {
    customers, selectedCustomerId, transactions, allTransactions, loading, error,
    selectedCustomer, hasCustomers, customersWithDebt, customersWithCredit, customersEven,
    totalDebt, totalCredit, netBalance, netDirection,
    fetchCustomers, fetchCustomerTransactions, fetchAllTransactions,
    refreshCustomerBalance, selectCustomer, refresh, clearError, reset,
    formatBalance, getTransactionTypeArabic
  }
})
