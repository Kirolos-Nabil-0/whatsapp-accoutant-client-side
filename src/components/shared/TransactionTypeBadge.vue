<template>
  <span class="type-badge" :class="typeClass">{{ label }}</span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TransactionType } from '@/types'

const props = defineProps<{ type: TransactionType }>()

const label = computed(() => {
  const labels: Record<string, string> = {
    DEBIT: 'عليه', CREDIT: 'له', PAYMENT_IN: 'تم دفع', PAYMENT_OUT: 'تم تحويل'
  }
  return labels[props.type] || props.type
})

const typeClass = computed(() => `type-${props.type.toLowerCase()}`)
</script>

<style scoped>
.type-badge {
  display: inline-block;
  padding: var(--wa-space-1) var(--wa-space-3);
  border-radius: var(--wa-radius-full);
  font-size: var(--wa-text-sm);
  font-weight: var(--wa-font-semibold);
  line-height: 1;
}
.type-debit { background: var(--wa-danger-bg); color: var(--wa-danger); }
.type-credit { background: var(--wa-success-bg); color: var(--wa-success); }
.type-payment_in { background: var(--wa-info-bg); color: var(--wa-info); }
.type-payment_out { background: var(--wa-warning-bg); color: var(--wa-warning); }
</style>
