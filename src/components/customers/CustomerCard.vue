<template>
  <ion-item
    button
    :detail="false"
    class="customer-item"
    :aria-label="`عرض تفاصيل ${customer.name || 'عميل'}`"
    @click="$emit('click')"
  >
    <AvatarInitial slot="start" :name="customer.name" :phone="customer.phone" size="md" />
    <ion-label>
      <h2 class="customer-name">{{ customer.name || 'عميل' }}</h2>
      <p class="customer-phone" dir="ltr">{{ formatPhone(customer.phone) }}</p>
    </ion-label>
    <div slot="end" class="card-end">
      <BalanceDisplay
        :amount="customer.balance.net"
        :direction="customer.balance.netDirection"
        size="sm"
        :show-label="false"
      />
      <ion-note class="last-activity">{{ formatRelativeTime(customer.createdAt) }}</ion-note>
    </div>
  </ion-item>
</template>

<script setup lang="ts">
import { IonItem, IonLabel, IonNote } from '@ionic/vue'
import { formatPhone, formatRelativeTime } from '@/utils/formatters'
import AvatarInitial from '@/components/shared/AvatarInitial.vue'
import BalanceDisplay from '@/components/shared/BalanceDisplay.vue'
import type { CustomerWithBalance } from '@/types'

defineProps<{
  customer: CustomerWithBalance
}>()

defineEmits<{
  click: []
}>()
</script>

<style scoped>
.customer-item {
  --background: var(--wa-surface);
  --padding-start: var(--wa-space-4);
  --padding-end: var(--wa-space-4);
  --inner-padding-end: 0;
  --min-height: 72px;
  --border-color: var(--wa-border-light);
}

.customer-item:active {
  transform: scale(0.98);
}

.customer-name {
  font-size: var(--wa-text-base);
  font-weight: var(--wa-font-medium);
  color: var(--wa-text-primary);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.customer-phone {
  font-size: var(--wa-text-sm);
  color: var(--wa-text-secondary);
  margin: var(--wa-space-1) 0 0;
  text-align: right;
}

.card-end {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  flex-shrink: 0;
}

.last-activity {
  font-size: var(--wa-text-xs);
}
</style>
