/**
 * WhatsApp Worker API Type Definitions
 *
 * Based on API Specification v2.0.0
 * Base URL: http://localhost:3001
 */

// ============================================================
// CONNECTION TYPES
// ============================================================

/**
 * Possible WhatsApp connection states
 */
export type ConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'qr_ready'
  | 'connected'

// ============================================================
// API REQUEST TYPES
// ============================================================

/**
 * Request payload for sending a message
 */
export interface SendMessageRequest {
  phone: string
  message: string
}

// ============================================================
// API RESPONSE TYPES
// ============================================================

/**
 * Response from GET /status endpoint
 */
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

/**
 * Response from GET /qr endpoint
 */
export interface QRResponse {
  qr: string | null
  status: ConnectionStatus
  qrDataUrl?: string
}

/**
 * Response from GET /health endpoint
 */
export interface HealthResponse {
  status: 'ok'
  timestamp: string
  uptime: number
}

/**
 * Response from POST /send endpoint
 */
export interface SendMessageResponse {
  success: boolean
  phone: string
  timestamp: string
}

/**
 * Standard error response from API
 */
export interface ErrorResponse {
  error: string
  details?: string
}

/**
 * Formatted error for internal use
 */
export interface ApiError {
  message: string
  statusCode?: number
  details?: string
}

/**
 * Generic API response wrapper
 */
export interface ApiResponse<T> {
  success: boolean
  data: T
  count?: number
}

/**
 * Response from GET /debug endpoint (troubleshooting)
 */
export interface DebugResponse {
  environment?: Record<string, unknown>
  whatsappState?: Record<string, unknown>
  sessionInfo?: Record<string, unknown>
  recentLogs?: Array<{
    timestamp: string
    level: string
    message: string
  }>
}

// ============================================================
// ACCOUNTING TYPES (Future REST Endpoints)
// ============================================================

/**
 * Transaction type enum
 */
export type TransactionType =
  | 'CREDIT'
  | 'DEBIT'
  | 'PAYMENT_IN'
  | 'PAYMENT_OUT'

/**
 * Transaction record
 */
export interface Transaction {
  id: string
  refNumber: number
  customerId: string
  type: TransactionType
  amount: number
  note?: string | null
  balanceAfter: number
  createdAt: string
  deletedAt?: string | null
}

/**
 * Customer record
 */
export interface Customer {
  id: string
  phone: string
  name?: string | null
  createdAt: string
}

/**
 * Balance direction
 */
export type BalanceDirection = 'CREDIT' | 'DEBIT' | 'EVEN'

/**
 * Customer balance summary
 */
export interface CustomerBalance {
  credit: number      // Total amount shop owes customer
  debit: number       // Total amount customer owes
  net: number         // credit - debit
  netDirection: BalanceDirection
}
