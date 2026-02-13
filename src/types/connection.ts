export type ConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'qr_ready'
  | 'connected'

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

export interface HealthResponse {
  status: 'ok'
  timestamp: string
  uptime: number
}
