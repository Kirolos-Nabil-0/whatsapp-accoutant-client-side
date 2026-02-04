import { ref, onMounted, onUnmounted } from 'vue'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'
const API_KEY = import.meta.env.VITE_API_KEY || ''

export type ConnectionStatus = 'disconnected' | 'connecting' | 'qr_ready' | 'connected'

export interface StatusResponse {
  status: ConnectionStatus
  connected: boolean
  info?: {
    pushname?: string
    jid?: string
  }
  reconnection?: {
    pending: boolean
    attempts: number
    maxAttempts: number
    whatsappLoggedOut: boolean
  }
  session?: {
    key: string
    exists: boolean
    size?: number
    source?: 'redis' | 'local'
  }
}

export interface QRResponse {
  qr: string | null
  status: ConnectionStatus
  qrDataUrl?: string
}

export function useWhatsApp() {
  const status = ref<StatusResponse | null>(null)
  const qr = ref<QRResponse | null>(null)
  const loading = ref(true)
  const error = ref<string | null>(null)
  let pollInterval: number | null = null

  async function fetchStatus() {
    try {
      const res = await fetch(`${API_URL}/status`, {
        headers: { 'X-API-Key': API_KEY }
      })
      if (!res.ok) throw new Error('Failed to fetch status')
      status.value = await res.json()
      error.value = null
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Unknown error'
    } finally {
      loading.value = false
    }
  }

  async function fetchQR() {
    try {
      const res = await fetch(`${API_URL}/qr`, {
        headers: { 'X-API-Key': API_KEY }
      })
      if (!res.ok) throw new Error('Failed to fetch QR')
      qr.value = await res.json()
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Unknown error'
    }
  }

  async function reconnect() {
    await fetch(`${API_URL}/init`, {
      method: 'POST',
      headers: { 'X-API-Key': API_KEY }
    })
    await fetchStatus()
  }

  async function logout() {
    await fetch(`${API_URL}/logout`, {
      method: 'POST',
      headers: { 'X-API-Key': API_KEY }
    })
    await fetchStatus()
  }

  function startPolling() {
    pollInterval = window.setInterval(async () => {
      await fetchStatus()
      if (status.value?.status === 'qr_ready') {
        await fetchQR()
      }
    }, 3000)
  }

  function stopPolling() {
    if (pollInterval) {
      clearInterval(pollInterval)
      pollInterval = null
    }
  }

  onMounted(async () => {
    await fetchStatus()
    await fetchQR()
    startPolling()
  })

  onUnmounted(() => {
    stopPolling()
  })

  return { status, qr, loading, error, reconnect, logout, fetchStatus, fetchQR }
}
