/**
 * Connection Store
 *
 * Manages WhatsApp connection state including:
 * - Connection status polling
 * - QR code fetching
 * - Connect/logout actions
 * - Session management
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { whatsappApi, type StatusResponse, type QRResponse, type ApiError } from '@/api/whatsapp-api'

export const useConnectionStore = defineStore('connection', () => {
  // ============================================================
  // STATE
  // ============================================================

  const status = ref<StatusResponse | null>(null)
  const qr = ref<QRResponse | null>(null)
  const loading = ref(true)
  const error = ref<string | null>(null)
  const pollInterval = ref<number | null>(null)

  // ============================================================
  // GETTERS
  // ============================================================

  const isConnected = computed(() => status.value?.connected ?? false)
  const connectionStatus = computed(() => status.value?.status ?? 'disconnected')
  const reconnecting = computed(() => status.value?.reconnection?.pending ?? false)
  const infoPushname = computed(() => status.value?.info?.pushname)
  const infoJid = computed(() => status.value?.info?.jid)
  const reconnectionAttempts = computed(() => status.value?.reconnection?.attempts ?? 0)
  const reconnectionMax = computed(() => status.value?.reconnection?.maxAttempts ?? 5)
  const whatsappLoggedOut = computed(() => status.value?.reconnection?.whatsappLoggedOut ?? false)

  // ============================================================
  // ACTIONS
  // ============================================================

  /**
   * Fetch current connection status from API
   */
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

  /**
   * Fetch QR code from API
   */
  async function fetchQR(): Promise<void> {
    try {
      qr.value = await whatsappApi.getQR()
      error.value = null
    } catch (err) {
      const apiError = err as ApiError
      error.value = apiError.message
    }
  }

  /**
   * Initialize WhatsApp connection
   */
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

  /**
   * Logout from WhatsApp
   */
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

  /**
   * Clear stored session (for troubleshooting)
   */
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

  /**
   * Start polling for status updates
   * Clears any existing interval first to prevent memory leaks
   */
  function startPolling(intervalMs: number = 3000): void {
    stopPolling() // Clear existing first

    pollInterval.value = window.setInterval(async () => {
      await fetchStatus()

      // Fetch QR when ready
      if (connectionStatus.value === 'qr_ready') {
        await fetchQR()
      }
    }, intervalMs)
  }

  /**
   * Stop polling for status updates
   */
  function stopPolling(): void {
    if (pollInterval.value) {
      clearInterval(pollInterval.value)
      pollInterval.value = null
    }
  }

  /**
   * Clear error state
   */
  function clearError(): void {
    error.value = null
  }

  // ============================================================
  // INITIALIZATION
  // ============================================================

  /**
   * Initialize the store - should be called from component
   */
  async function initialize(): Promise<void> {
    await fetchStatus()
    await fetchQR()
    startPolling()
  }

  // ============================================================
  // RETURN
  // ============================================================

  return {
    // State
    status,
    qr,
    loading,
    error,

    // Getters
    isConnected,
    connectionStatus,
    reconnecting,
    infoPushname,
    infoJid,
    reconnectionAttempts,
    reconnectionMax,
    whatsappLoggedOut,

    // Actions
    fetchStatus,
    fetchQR,
    init,
    logout,
    clearSession,
    startPolling,
    stopPolling,
    clearError,
    initialize
  }
})
