/**
 * Formatting Utilities
 *
 * Functions for formatting numbers, dates, and text in Arabic
 */

/**
 * Format currency amount in Egyptian Pounds
 */
export function formatCurrency(amount: number): string {
  const formatted = new Intl.NumberFormat('ar-EG', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Math.abs(amount))

  return `${formatted} جنيه`
}

/**
 * Format date in Arabic locale
 */
export function formatDate(dateString: string): string {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return ''

  return new Intl.DateTimeFormat('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date)
}

/**
 * Format date and time in Arabic locale
 */
export function formatDateTime(dateString: string): string {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return ''

  return new Intl.DateTimeFormat('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hour12: true
  }).format(date)
}

/**
 * Format relative time (e.g., "منذ 5 دقائق")
 */
export function formatRelativeTime(dateString: string): string {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return ''
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSeconds = Math.floor(diffMs / 1000)
  const diffMinutes = Math.floor(diffSeconds / 60)
  const diffHours = Math.floor(diffMinutes / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffSeconds < 60) {
    return 'الآن'
  } else if (diffMinutes < 60) {
    return `منذ ${diffMinutes} ${diffMinutes === 1 ? 'دقيقة' : 'دقيقة'}`
  } else if (diffHours < 24) {
    return `منذ ${diffHours} ${diffHours === 1 ? 'ساعة' : 'ساعة'}`
  } else if (diffDays < 30) {
    return `منذ ${diffDays} ${diffDays === 1 ? 'يوم' : 'يوم'}`
  } else {
    return formatDate(dateString)
  }
}

/**
 * Format phone number for display
 * Converts international format to local Egyptian format
 */
export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '')

  // If starts with 20 (Egypt country code), convert to local format
  if (cleaned.startsWith('20')) {
    const local = cleaned.slice(2)
    if (local.length === 10) {
      return `0${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`
    }
    return `0${local}`
  }

  // If already starts with 0, format it
  if (cleaned.startsWith('0') && cleaned.length === 11) {
    return `${cleaned.slice(0, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`
  }

  return phone
}

/**
 * Format transaction type in Arabic
 */
export function formatTransactionType(type: string): string {
  const types: Record<string, string> = {
    'CREDIT': 'له',
    'DEBIT': 'عليه',
    'PAYMENT_IN': 'تم دفع',
    'PAYMENT_OUT': 'تم تحويل'
  }
  return types[type] || type
}

/**
 * Get color for transaction type
 */
export function getTransactionColor(type: string): string {
  const colors: Record<string, string> = {
    'CREDIT': 'success',      // Green - shop owes customer
    'DEBIT': 'danger',        // Red - customer owes shop
    'PAYMENT_IN': 'primary',  // Blue - payment received
    'PAYMENT_OUT': 'warning'  // Orange - payment sent
  }
  return colors[type] || 'medium'
}

/**
 * Get color for balance direction
 */
export function getBalanceColor(direction: string): string {
  const colors: Record<string, string> = {
    'CREDIT': 'success',  // Shop owes customer
    'DEBIT': 'danger',    // Customer owes shop
    'EVEN': 'medium'      // Balanced
  }
  return colors[direction] || 'medium'
}

/**
 * Format balance text in Arabic
 */
export function formatBalanceText(net: number, direction: string): string {
  if (direction === 'EVEN') {
    return 'الحساب متوازن'
  }

  const amount = formatCurrency(Math.abs(net))

  if (direction === 'DEBIT') {
    return `عليه ${amount}`
  } else {
    return `له ${amount}`
  }
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

/**
 * Convert Arabic-Indic numerals to Western numerals
 */
export function convertArabicNumerals(str: string): string {
  const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']
  const westernNumerals = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']

  let result = str
  arabicNumerals.forEach((arabic, index) => {
    const replacement = westernNumerals[index]
    if (replacement !== undefined) {
      result = result.replace(new RegExp(arabic, 'g'), replacement)
    }
  })

  return result
}
