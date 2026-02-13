import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { whatsappApi } from '@/api/whatsapp-api'
import type { StatusResponse, QRResponse, ApiError } from '@/types'

export const useConnectionStore = defineStore('connection', () => {
  const status = ref<StatusResponse | null>(null)
  const qr = ref<QRResponse | null>(null)
  const loading = ref(true)
  const error = ref<string | null>(null)
  const pollInterval = ref<number | null>(null)

  const isConnected = computed(() => status.value?.connected ?? false)
  const connectionStatus = computed(() => status.value?.status ?? 'disconnected')
  const reconnecting = computed(() => status.value?.reconnection?.pending ?? false)
  const infoPushname = computed(() => status.value?.info?.pushname)
  const infoJid = computed(() => status.value?.info?.jid)
  const reconnectionAttempts = computed(() => status.value?.reconnection?.attempts ?? 0)
  const reconnectionMax = computed(() => status.value?.reconnection?.maxAttempts ?? 5)
  const whatsappLoggedOut = computed(() => status.value?.reconnection?.whatsappLoggedOut ?? false)

  async function fetchStatus(): Promise<void> {
    try {
      status.value = await whatsappApi.getStatus()
      error.value = null
    } catch (err) {
      const apiError = err as ApiError
      error.value = apiError.message
    } finally {
      loading.value = false
    }
  }

  async function fetchQR(): Promise<void> {
    try {
      qr.value = await whatsappApi.getQR()
      error.value = null
    } catch (err) {
      const apiError = err as ApiError
      error.value = apiError.message
    }
  }

  async function init(): Promise<void> {
    try {
      await whatsappApi.init()
      await fetchStatus()
      error.value = null
    } catch (err) {
      const apiError = err as ApiError
      error.value = apiError.message
      throw err
    }
  }

  async function logout(): Promise<void> {
    try {
      await whatsappApi.logout()
      await fetchStatus()
      error.value = null
    } catch (err) {
      const apiError = err as ApiError
      error.value = apiError.message
      throw err
    }
  }

  async function clearSession(): Promise<void> {
    try {
      await whatsappApi.clearSession()
      status.value = null
      qr.value = null
      error.value = null
    } catch (err) {
      const apiError = err as ApiError
      error.value = apiError.message
      throw err
    }
  }

  function startPolling(intervalMs: number = 3000): void {
    stopPolling()
    pollInterval.value = window.setInterval(async () => {
      await fetchStatus()
      if (connectionStatus.value === 'qr_ready') {
        await fetchQR()
      }
    }, intervalMs)
  }

  function stopPolling(): void {
    if (pollInterval.value) {
      clearInterval(pollInterval.value)
      pollInterval.value = null
    }
  }

  function clearError(): void {
    error.value = null
  }

  async function initialize(): Promise<void> {
    await fetchStatus()
    await fetchQR()
    startPolling()
  }

  return {
    status, qr, loading, error,
    isConnected, connectionStatus, reconnecting, infoPushname, infoJid,
    reconnectionAttempts, reconnectionMax, whatsappLoggedOut,
    fetchStatus, fetchQR, init, logout, clearSession,
    startPolling, stopPolling, clearError, initialize
  }
})
