export type TransactionType =
  | 'CREDIT'
  | 'DEBIT'
  | 'PAYMENT_IN'
  | 'PAYMENT_OUT'

export interface Transaction {
  id: string
  refNumber: number
  customerId?: string
  customer?: {
    id: string
    phone: string
    name: string | null
  }
  type: TransactionType
  amount: number
  note?: string | null
  balanceAfter: number
  createdAt: string
  deletedAt?: string | null
}

export interface CreateTransactionRequest {
  customerId: string
  type: TransactionType
  amount: number
  note?: string
}

export interface UpdateTransactionRequest {
  type?: TransactionType
  amount?: number
  note?: string
}
