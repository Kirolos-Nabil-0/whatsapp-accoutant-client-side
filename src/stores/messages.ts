/**
 * Messages Store
 *
 * Manages message sending functionality including:
 * - Send message state
 * - Last sent message tracking
 * - Error handling
 */

import { defineStore } from 'pinia'
import { ref } from 'vue'
import { whatsappApi, type ApiError } from '@/api/whatsapp-api'

export interface LastSentMessage {
  phone: string
  message: string
  timestamp: string
}

export const useMessagesStore = defineStore('messages', () => {
  // ============================================================
  // STATE
  // ============================================================

  const sending = ref(false)
  const lastSent = ref<LastSentMessage | null>(null)
  const error = ref<string | null>(null)

  // ============================================================
  // ACTIONS
  // ============================================================

  /**
   * Send a WhatsApp message
   * @param phone - Phone number (with country code)
   * @param message - Message content
   */
  async function sendMessage(phone: string, message: string): Promise<void> {
    // Validate inputs
    const trimmedPhone = phone.trim()
    const trimmedMessage = message.trim()

    if (!trimmedPhone) {
      error.value = 'يرجى إدخال رقم الهاتف'
      return
    }

    if (!trimmedMessage) {
      error.value = 'يرجى إدخال الرسالة'
      return
    }

    sending.value = true
    error.value = null

    try {
      const response = await whatsappApi.sendMessage({
        phone: trimmedPhone,
        message: trimmedMessage
      })

      // Store last sent message
      lastSent.value = {
        phone: response.phone,
        message: trimmedMessage,
        timestamp: response.timestamp
      }

      error.value = null
    } catch (err) {
      const apiError = err as ApiError

      // Map common errors to Arabic messages
      if (apiError.statusCode === 503) {
        error.value = 'واتساب غير متصل. يرجى التأكد من الاتصال أولاً'
      } else if (apiError.statusCode === 400) {
        error.value = 'بيانات غير صحيحة. يرجى التحقق من رقم الهاتف والرسالة'
      } else {
        error.value = apiError.message || 'فشل إرسال الرسالة'
      }

      throw err
    } finally {
      sending.value = false
    }
  }

  /**
   * Format phone number for display
   * @param phone - Raw phone number
   */
  function formatPhone(phone: string): string {
    const cleaned = phone.replace(/\D/g, '') // Remove non-digits

    if (cleaned.startsWith('20')) {
      return `0${cleaned.slice(2)}`
    }

    return cleaned
  }

  /**
   * Clear error state
   */
  function clearError(): void {
    error.value = null
  }

  /**
   * Reset store state
   */
  function reset(): void {
    sending.value = false
    lastSent.value = null
    error.value = null
  }

  // ============================================================
  // RETURN
  // ============================================================

  return {
    // State
    sending,
    lastSent,
    error,

    // Actions
    sendMessage,
    formatPhone,
    clearError,
    reset
  }
})
