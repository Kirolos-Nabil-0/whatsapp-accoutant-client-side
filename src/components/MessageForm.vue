<template>
  <div class="message-form-container">
    <ion-card class="message-form-card">
      <ion-card-header>
        <ion-card-title>إرسال رسالة</ion-card-title>
        <ion-card-subtitle>أرسل رسالة إلى أي رقم هاتف</ion-card-subtitle>
      </ion-card-header>

      <ion-card-content>
        <form @submit.prevent="handleSubmit">
          <!-- Phone Input -->
          <ion-item class="form-item" :class="{ 'item-has-error': phoneError }">
            <ion-label position="floating" class="form-label">رقم الهاتف</ion-label>
            <ion-input
              v-model="phone"
              type="tel"
              placeholder="201xxxxxxxxx"
              inputmode="tel"
              :autofocus="true"
              :disabled="sending"
              aria-label="رقم الهاتف"
            />
          </ion-item>
          <ion-text v-if="phoneError" color="danger" class="error-text">
            {{ phoneError }}
          </ion-text>

          <!-- Message Input -->
          <ion-item class="form-item" :class="{ 'item-has-error': messageError }">
            <ion-label position="floating" class="form-label">الرسالة</ion-label>
            <ion-textarea
              v-model="message"
              :rows="4"
              :cols="20"
              placeholder="اكتب رسالتك هنا..."
              :disabled="sending"
              aria-label="محتوى الرسالة"
            />
          </ion-item>
          <ion-text v-if="messageError" color="danger" class="error-text">
            {{ messageError }}
          </ion-text>

          <!-- Character Count -->
          <ion-text color="medium" class="char-count">
            {{ message.length }} حرف
          </ion-text>

          <!-- Submit Button -->
          <ion-button
            type="submit"
            expand="block"
            :disabled="!canSubmit"
            :loading="sending"
            class="submit-button"
            aria-label="إرسال الرسالة"
          >
            <ion-icon slot="start" :icon="sendOutline" />
            إرسال
          </ion-button>
        </form>

        <!-- Success Message -->
        <transition name="fade">
          <div v-if="showSuccess" class="success-message">
            <ion-icon :icon="checkmarkCircle" class="success-icon" />
            <ion-text color="success">تم إرسال الرسالة بنجاح!</ion-text>
          </div>
        </transition>
      </ion-card-content>
    </ion-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonButton,
  IonIcon,
  IonText
} from '@ionic/vue'
import { sendOutline, checkmarkCircle } from 'ionicons/icons'
import { useMessagesStore } from '@/stores/messages'

const messagesStore = useMessagesStore()
const { sending } = storeToRefs(messagesStore)

const phone = ref('')
const message = ref('')
const phoneError = ref('')
const messageError = ref('')
const showSuccess = ref(false)

const canSubmit = computed(() => {
  return phone.value.trim().length > 0 &&
         message.value.trim().length > 0 &&
         !sending.value &&
         !phoneError.value &&
         !messageError.value
})

// Validate phone number
function validatePhone(): boolean {
  phoneError.value = ''
  const cleaned = phone.value.replace(/\D/g, '')

  if (!phone.value.trim()) {
    phoneError.value = 'يرجى إدخال رقم الهاتف'
    return false
  }

  if (cleaned.length < 10 || cleaned.length > 15) {
    phoneError.value = 'رقم الهاتف يجب أن يكون بين 10-15 رقم'
    return false
  }

  return true
}

// Validate message
function validateMessage(): boolean {
  messageError.value = ''

  if (!message.value.trim()) {
    messageError.value = 'يرجى إدخال الرسالة'
    return false
  }

  if (message.value.length > 1000) {
    messageError.value = 'الرسالة طويلة جداً (الحد الأقصى 1000 حرف)'
    return false
  }

  return true
}

// Watch for changes to clear errors
watch(phone, () => {
  if (phoneError.value) validatePhone()
})

watch(message, () => {
  if (messageError.value) validateMessage()
})

async function handleSubmit() {
  showSuccess.value = false

  if (!validatePhone() || !validateMessage()) {
    return
  }

  try {
    await messagesStore.sendMessage(phone.value.trim(), message.value.trim())

    // Show success message
    showSuccess.value = true
    setTimeout(() => {
      showSuccess.value = false
    }, 3000)

    // Clear form
    phone.value = ''
    message.value = ''
  } catch {
    // Error is handled by the store
  }
}
</script>

<style scoped>
.message-form-container {
  max-width: 600px;
  margin: 0 auto;
}

.message-form-card {
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

.form-item {
  --padding-start: 0;
  --padding-end: 0;
  --inner-padding-end: 0;
  --background: transparent;
  margin-bottom: var(--ion-spacing-md);
}

.form-label {
  font-weight: 600;
  color: var(--ion-color-medium);
  font-size: 0.9rem;
}

.item-has-error {
  --highlight-color: var(--ion-color-danger);
}

.error-text {
  display: block;
  font-size: 0.875rem;
  margin-top: -8px;
  margin-bottom: var(--ion-spacing-sm);
  padding-right: 16px;
}

.char-count {
  display: block;
  text-align: left;
  font-size: 0.75rem;
  color: var(--ion-color-medium);
  margin-top: -8px;
  margin-bottom: var(--ion-spacing-md);
  padding-right: 16px;
}

.submit-button {
  --border-radius: 12px;
  --background: var(--ion-color-whatsapp);
  --background-hover: var(--ion-color-whatsapp-shade);
  height: 56px;
  font-weight: 600;
  margin-top: var(--ion-spacing-md);
}

.success-message {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--ion-spacing-sm);
  padding: var(--ion-spacing-md);
  background: rgba(37, 211, 102, 0.12);
  border-radius: 12px;
  margin-top: var(--ion-spacing-md);
}

.success-icon {
  font-size: 24px;
  color: var(--ion-color-success);
}

/* Fade transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Light mode */
@media (prefers-color-scheme: light) {
  .message-form-card {
    --background: #ffffff;
  }
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  .message-form-card {
    --background: #1e1e1e;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.5);
  }

  ion-card-header {
    --color: #ffffff;
  }

  ion-card-title {
    color: #ffffff;
  }

  ion-card-subtitle {
    color: #b0b0b0;
  }

  .form-item {
    --color: #e0e0e0;
  }

  ion-input,
  ion-textarea {
    --color: #e0e0e0;
    --placeholder-color: #808080;
  }

  .success-message {
    background: rgba(37, 211, 102, 0.18);
  }
}
</style>
