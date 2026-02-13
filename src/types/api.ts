export interface SendMessageRequest {
  phone: string
  message: string
}

export interface SendMessageResponse {
  success: boolean
  phone: string
  timestamp: string
}

export interface ErrorResponse {
  error: string
  details?: string
}

export interface ApiError {
  message: string
  statusCode?: number
  details?: string
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  count?: number
}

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
