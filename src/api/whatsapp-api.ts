/**
 * WhatsApp Worker API Client
 *
 * Axios-based API client for WhatsApp Worker service
 * Handles authentication, error transformation, and all API endpoints
 */

import axios, { type AxiosInstance, type AxiosError } from 'axios'
import type {
  StatusResponse,
  QRResponse,
  HealthResponse,
  SendMessageRequest,
  SendMessageResponse,
  ErrorResponse,
  ApiError,
  DebugResponse,
  Customer,
  CustomerBalance,
  Transaction,
  ApiResponse
} from './types'

// ============================================================
// SINGLETON PATTERN
// ============================================================

let instance: WhatsappApiService | null = null

// ============================================================
// API CLIENT CLASS
// ============================================================

class WhatsappApiService {
  private client: AxiosInstance
  private healthClient: AxiosInstance

  constructor() {
    const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3001'
    const apiKey = import.meta.env.VITE_API_KEY || ''

    // Main client with authentication
    this.client = axios.create({
      baseURL,
      headers: {
        'X-API-Key': apiKey,
        'Content-Type': 'application/json'
      }
    })

    // Separate client for health endpoint (no auth required)
    this.healthClient = axios.create({
      baseURL
    })

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ErrorResponse>) => {
        // Transform errors to consistent format
        const apiError: ApiError = {
          message: error.response?.data?.error || error.message || 'Unknown error',
          statusCode: error.response?.status,
          details: error.response?.data?.details
        }
        throw apiError
      }
    )
  }

  // ============================================================
  // HEALTH ENDPOINT (no auth)
  // ============================================================

  /**
   * GET /health
   * Health check - no authentication required
   */
  async getHealth(): Promise<HealthResponse> {
    const { data } = await this.healthClient.get<HealthResponse>('/health')
    return data
  }

  // ============================================================
  // CONNECTION ENDPOINTS
  // ============================================================

  /**
   * GET /status
   * Get current WhatsApp connection status
   */
  async getStatus(): Promise<StatusResponse> {
    const { data } = await this.client.get<StatusResponse>('/status')
    return data
  }

  /**
   * GET /qr
   * Fetch QR code for WhatsApp authentication
   */
  async getQR(): Promise<QRResponse> {
    const { data } = await this.client.get<QRResponse>('/qr')
    return data
  }

  /**
   * POST /init
   * Initialize or reinitialize WhatsApp client
   */
  async init(): Promise<{ message: string }> {
    const { data } = await this.client.post<{ message: string }>('/init')
    return data
  }

  /**
   * POST /logout
   * Disconnect WhatsApp and clear session
   */
  async logout(): Promise<{ message: string }> {
    const { data } = await this.client.post<{ message: string }>('/logout')
    return data
  }

  /**
   * POST /clear-session
   * Delete stored WhatsApp session
   * Use for troubleshooting corrupted sessions
   */
  async clearSession(): Promise<{ message: string }> {
    const { data } = await this.client.post<{ message: string }>('/clear-session')
    return data
  }

  // ============================================================
  // MESSAGING ENDPOINTS
  // ============================================================

  /**
   * POST /send
   * Send a WhatsApp message programmatically
   * @param data - Phone number and message
   */
  async sendMessage(data: SendMessageRequest): Promise<SendMessageResponse> {
    const { data: response } = await this.client.post<SendMessageResponse>('/send', data)
    return response
  }

  // ============================================================
  // DEBUG ENDPOINT
  // ============================================================

  /**
   * GET /debug
   * Get troubleshooting information
   * Includes environment config, WhatsApp state, session info, and recent logs
   */
  async getDebug(): Promise<DebugResponse> {
    const { data } = await this.client.get<DebugResponse>('/debug')
    return data
  }

  // ============================================================
  // ACCOUNTING ENDPOINTS
  // ============================================================

  /**
   * GET /api/customers
   * Get all customers with their balance information
   */
  async getCustomers(): Promise<Array<Customer & { balance: CustomerBalance }>> {
    const { data } = await this.client.get<ApiResponse<Array<Customer & { balance: CustomerBalance }>>>('/api/customers')
    return data.data
  }

  /**
   * GET /api/customers/:customerId
   * Get a specific customer by ID
   */
  async getCustomer(customerId: string): Promise<Customer> {
    const { data } = await this.client.get<ApiResponse<Customer>>(`/api/customers/${customerId}`)
    return data.data
  }

  /**
   * GET /api/customers/:customerId/balance
   * Get customer balance summary
   */
  async getCustomerBalance(customerId: string): Promise<CustomerBalance> {
    const { data } = await this.client.get<ApiResponse<CustomerBalance>>(`/api/customers/${customerId}/balance`)
    return data.data
  }

  /**
   * GET /api/customers/:customerId/transactions
   * Get transactions for a specific customer
   */
  async getCustomerTransactions(customerId: string): Promise<Transaction[]> {
    const { data } = await this.client.get<ApiResponse<Transaction[]>>(`/api/customers/${customerId}/transactions`)
    return data.data
  }

  /**
   * GET /api/transactions
   * Get all transactions, optionally filtered by customer phone
   */
  async getTransactions(params?: { phone?: string; limit?: number }): Promise<Transaction[]> {
    const { data } = await this.client.get<ApiResponse<Transaction[]>>('/api/transactions', { params })
    return data.data
  }
}

// ============================================================
// EXPORT SINGLETON INSTANCE
// ============================================================

export const whatsappApi = instance ?? new WhatsappApiService()

// Export class for testing
export { WhatsappApiService }

// Export types
export * from './types'
