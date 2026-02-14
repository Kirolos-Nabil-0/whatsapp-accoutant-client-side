<template>
  <ion-modal
    :is-open="isOpen"
    :breakpoints="[0, 0.75, 1]"
    :initial-breakpoint="0.75"
    handle
    @did-dismiss="$emit('close')"
  >
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ isEdit ? 'تعديل معاملة' : 'إضافة معاملة' }}</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="$emit('close')">إغلاق</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <ion-list>
        <ion-item>
          <ion-label position="stacked" class="field-label">العميل</ion-label>
          <ion-select
            v-model="form.customerId"
            :disabled="!!customerId || isEdit"
            interface="action-sheet"
            placeholder="اختر العميل"
            cancel-text="إلغاء"
          >
            <ion-select-option
              v-for="c in customers"
              :key="c.id"
              :value="c.id"
            >
              {{ c.name || formatPhone(c.phone) }}
            </ion-select-option>
          </ion-select>
        </ion-item>

        <ion-item lines="none" class="segment-item">
          <ion-label position="stacked" class="field-label">نوع المعاملة</ion-label>
          <ion-segment v-model="form.type" mode="ios">
            <ion-segment-button value="DEBIT">
              <ion-label>عليه</ion-label>
            </ion-segment-button>
            <ion-segment-button value="CREDIT">
              <ion-label>له</ion-label>
            </ion-segment-button>
            <ion-segment-button value="PAYMENT_IN">
              <ion-label>تم دفع</ion-label>
            </ion-segment-button>
            <ion-segment-button value="PAYMENT_OUT">
              <ion-label>تم تحويل</ion-label>
            </ion-segment-button>
          </ion-segment>
        </ion-item>

        <ion-item>
          <ion-label position="stacked" class="field-label">المبلغ (جنيه)</ion-label>
          <ion-input
            v-model="form.amount"
            type="number"
            inputmode="decimal"
            placeholder="0.00"
            :min="0.01"
            class="amount-input"
          />
        </ion-item>

        <ion-item>
          <ion-label position="stacked" class="field-label">ملاحظات (اختياري)</ion-label>
          <ion-textarea
            v-model="form.note"
            :rows="3"
            placeholder="أضف ملاحظة..."
          />
        </ion-item>
      </ion-list>

      <ion-button
        expand="block"
        :disabled="!isValid || saving"
        class="submit-button"
        @click="handleSubmit"
      >
        <ion-spinner v-if="saving" name="crescent" />
        <span v-else>{{ isEdit ? 'تعديل معاملة' : 'إضافة معاملة' }}</span>
      </ion-button>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import {
  IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonContent, IonList, IonItem, IonSelect, IonSelectOption, IonSegment, IonSegmentButton,
  IonLabel, IonInput, IonTextarea, IonSpinner, toastController
} from '@ionic/vue'
import { formatPhone } from '@/utils/formatters'
import { convertArabicNumerals } from '@/utils/formatters'
import { whatsappApi } from '@/api/whatsapp-api'
import { useAccountingStore } from '@/stores/accounting'
import type { Transaction, TransactionType } from '@/types'

const props = withDefaults(defineProps<{
  isOpen: boolean
  customerId?: string | null
  editTransaction?: Transaction | null
}>(), { customerId: null, editTransaction: null })

const emit = defineEmits<{
  close: []
  saved: [transaction: Transaction]
}>()

const accountingStore = useAccountingStore()

const customers = computed(() => accountingStore.customers)
const isEdit = computed(() => !!props.editTransaction)
const saving = ref(false)

const form = reactive({
  customerId: '' as string,
  type: 'DEBIT' as TransactionType,
  amount: '' as string | number,
  note: '' as string
})

watch(() => props.isOpen, (open) => {
  if (open) {
    if (props.editTransaction) {
      form.customerId = props.editTransaction.customer?.id || props.editTransaction.customerId || ''
      form.type = props.editTransaction.type
      form.amount = props.editTransaction.amount
      form.note = props.editTransaction.note || ''
    } else {
      form.customerId = props.customerId || ''
      form.type = 'DEBIT'
      form.amount = ''
      form.note = ''
    }
  }
})

const isValid = computed(() => {
  const amount = typeof form.amount === 'string'
    ? parseFloat(convertArabicNumerals(form.amount))
    : form.amount
  return form.customerId && form.type && amount > 0
})

async function handleSubmit() {
  const amount = typeof form.amount === 'string'
    ? parseFloat(convertArabicNumerals(form.amount))
    : form.amount

  if (!amount || amount <= 0) return

  saving.value = true
  try {
    let result: Transaction
    if (isEdit.value && props.editTransaction) {
      result = await whatsappApi.updateTransaction(props.editTransaction.id, {
        type: form.type,
        amount,
        note: form.note || undefined
      })
    } else {
      result = await whatsappApi.createTransaction({
        customerId: form.customerId,
        type: form.type,
        amount,
        note: form.note || undefined
      })
    }
    emit('saved', result)
    emit('close')

    const toast = await toastController.create({
      message: isEdit.value ? 'تم تعديل المعاملة بنجاح' : 'تم إضافة المعاملة بنجاح',
      duration: 2500,
      position: 'top',
      color: 'success',
      buttons: [{ text: 'حسناً', role: 'cancel' }]
    })
    await toast.present()
  } catch {
    const toast = await toastController.create({
      message: 'حدث خطأ، يرجى المحاولة مرة أخرى',
      duration: 4000,
      position: 'top',
      color: 'danger',
      buttons: [{ text: 'حسناً', role: 'cancel' }]
    })
    await toast.present()
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
ion-list {
  --background: transparent;
  margin-bottom: var(--wa-space-4);
}

ion-item {
  --background: transparent;
}

.field-label {
  font-size: var(--wa-text-sm);
  font-weight: var(--wa-font-semibold);
  color: var(--wa-text-secondary);
  margin-bottom: var(--wa-space-2);
}

.segment-item {
  --inner-padding-end: 0;
  --padding-start: 0;
}

.amount-input {
  --background: var(--wa-surface-secondary);
  --border-radius: var(--wa-radius-md);
  --padding-start: var(--wa-space-4);
  --padding-end: var(--wa-space-4);
  font-size: var(--wa-text-xl);
  font-weight: var(--wa-font-bold);
  text-align: center;
  height: 56px;
}

ion-segment {
  --background: var(--wa-surface-secondary);
  border-radius: var(--wa-radius-md);
  padding: var(--wa-space-1);
  margin-top: var(--wa-space-2);
}

ion-segment-button {
  --border-radius: var(--wa-radius-sm);
  --indicator-color: var(--wa-surface);
  --indicator-box-shadow: var(--wa-shadow-sm);
  --color: var(--wa-text-secondary);
  --color-checked: var(--wa-text-primary);
  font-weight: var(--wa-font-semibold);
  font-size: var(--wa-text-sm);
  min-height: 36px;
}

ion-select {
  --background: var(--wa-surface-secondary);
  --border-radius: var(--wa-radius-md);
  --padding-start: var(--wa-space-4);
}

ion-textarea {
  --background: var(--wa-surface-secondary);
  --border-radius: var(--wa-radius-md);
  --padding-start: var(--wa-space-4);
  --padding-end: var(--wa-space-4);
}

.submit-button {
  --background: var(--wa-primary);
  --border-radius: var(--wa-radius-md);
  height: 52px;
  font-weight: var(--wa-font-semibold);
  margin-top: var(--wa-space-6);
}
</style>
