export interface Customer {
  id: string
  phone: string
  name?: string | null
  createdAt: string
}

export type BalanceDirection = 'CREDIT' | 'DEBIT' | 'EVEN'

export interface CustomerBalance {
  credit: number
  debit: number
  net: number
  netDirection: BalanceDirection
}

export interface CustomerWithBalance extends Customer {
  balance: CustomerBalance
}
