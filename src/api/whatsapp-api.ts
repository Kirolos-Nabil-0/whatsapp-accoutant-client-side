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
  ApiResponse,
  CreateTransactionRequest,
  UpdateTransactionRequest,
  CustomerWithBalance,
  ShopSettings,
  UpdateShopSettingsRequest
} from '@/types'

let instance: WhatsappApiService | null = null

class WhatsappApiService {
  private client: AxiosInstance
  private healthClient: AxiosInstance

  constructor() {
    const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3001'
    const apiKey = import.meta.env.VITE_API_KEY || ''

    this.client = axios.create({
      baseURL,
      headers: {
        'X-API-Key': apiKey,
        'Content-Type': 'application/json'
      }
    })

    this.healthClient = axios.create({ baseURL })

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ErrorResponse>) => {
        const apiError: ApiError = {
          message: error.response?.data?.error || error.message || 'Unknown error',
          statusCode: error.response?.status,
          details: error.response?.data?.details
        }
        throw apiError
      }
    )
  }

  // Health (no auth)
  async getHealth(): Promise<HealthResponse> {
    const { data } = await this.healthClient.get<HealthResponse>('/health')
    return data
  }

  // Connection
  async getStatus(): Promise<StatusResponse> {
    const { data } = await this.client.get<StatusResponse>('/status')
    return data
  }

  async getQR(): Promise<QRResponse> {
    const { data } = await this.client.get<QRResponse>('/qr')
    return data
  }

  async init(): Promise<{ message: string }> {
    const { data } = await this.client.post<{ message: string }>('/init')
    return data
  }

  async logout(): Promise<{ message: string }> {
    const { data } = await this.client.post<{ message: string }>('/logout')
    return data
  }

  async clearSession(): Promise<{ message: string }> {
    const { data } = await this.client.post<{ message: string }>('/clear-session')
    return data
  }

  // Messaging
  async sendMessage(payload: SendMessageRequest): Promise<SendMessageResponse> {
    const { data } = await this.client.post<SendMessageResponse>('/send', payload)
    return data
  }

  // Debug
  async getDebug(): Promise<DebugResponse> {
    const { data } = await this.client.get<DebugResponse>('/debug')
    return data
  }

  // Customers
  async getCustomers(): Promise<CustomerWithBalance[]> {
    const { data } = await this.client.get<ApiResponse<CustomerWithBalance[]>>('/api/customers')
    return data.data
  }

  async getCustomer(customerId: string): Promise<Customer> {
    const { data } = await this.client.get<ApiResponse<Customer>>(`/api/customers/${customerId}`)
    return data.data
  }

  async getCustomerBalance(customerId: string): Promise<CustomerBalance> {
    const { data } = await this.client.get<ApiResponse<CustomerBalance>>(`/api/customers/${customerId}/balance`)
    return data.data
  }

  async getCustomerTransactions(customerId: string): Promise<Transaction[]> {
    const { data } = await this.client.get<ApiResponse<Transaction[]>>(`/api/customers/${customerId}/transactions`)
    return data.data
  }

  // Transactions
  async getTransactions(params?: { phone?: string; limit?: number }): Promise<Transaction[]> {
    const { data } = await this.client.get<ApiResponse<Transaction[]>>('/api/transactions', { params })
    return data.data
  }

  async createTransaction(payload: CreateTransactionRequest): Promise<Transaction> {
    const { data } = await this.client.post<ApiResponse<Transaction>>('/api/transactions', payload)
    return data.data
  }

  async updateTransaction(transactionId: string, payload: UpdateTransactionRequest): Promise<Transaction> {
    const { data } = await this.client.put<ApiResponse<Transaction>>(`/api/transactions/${transactionId}`, payload)
    return data.data
  }

  async deleteTransaction(transactionId: string): Promise<void> {
    await this.client.delete(`/api/transactions/${transactionId}`)
  }

  // Settings
  async getSettings(): Promise<ShopSettings> {
    const { data } = await this.client.get<ShopSettings>('/api/settings')
    return data
  }

  async updateSettings(payload: UpdateShopSettingsRequest): Promise<ShopSettings> {
    const { data } = await this.client.put<ShopSettings>('/api/settings', payload)
    return data
  }
}

// Fix singleton: assign instance variable
instance = instance ?? new WhatsappApiService()
export const whatsappApi = instance

export { WhatsappApiService }
export * from '@/types'
