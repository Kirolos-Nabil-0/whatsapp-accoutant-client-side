import { defineStore } from 'pinia'
import { ref } from 'vue'
import { whatsappApi } from '@/api/whatsapp-api'
import type { ApiError } from '@/types'

export interface LastSentMessage {
  phone: string
  message: string
  timestamp: string
}

export const useMessagesStore = defineStore('messages', () => {
  const sending = ref(false)
  const lastSent = ref<LastSentMessage | null>(null)
  const error = ref<string | null>(null)

  async function sendMessage(phone: string, message: string): Promise<void> {
    const trimmedPhone = phone.trim()
    const trimmedMessage = message.trim()

    if (!trimmedPhone) { error.value = 'يرجى إدخال رقم الهاتف'; return }
    if (!trimmedMessage) { error.value = 'يرجى إدخال الرسالة'; return }

    sending.value = true
    error.value = null

    try {
      const response = await whatsappApi.sendMessage({
        phone: trimmedPhone,
        message: trimmedMessage
      })
      lastSent.value = {
        phone: response.phone,
        message: trimmedMessage,
        timestamp: response.timestamp
      }
      error.value = null
    } catch (err) {
      const apiError = err as ApiError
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

  function clearError(): void { error.value = null }

  function reset(): void {
    sending.value = false
    lastSent.value = null
    error.value = null
  }

  return { sending, lastSent, error, sendMessage, clearError, reset }
})
