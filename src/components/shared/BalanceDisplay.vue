<template>
  <div class="balance-display" :class="[`size-${size}`, directionClass]" :aria-label="`الرصيد: ${displayText}`">
    <span class="amount">{{ formattedAmount }}</span>
    <span v-if="showLabel" class="direction-label">{{ directionLabel }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { formatCurrency } from '@/utils/formatters'

const props = withDefaults(defineProps<{
  amount: number
  direction: 'CREDIT' | 'DEBIT' | 'EVEN'
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  showCurrency?: boolean
}>(), { size: 'md', showLabel: true, showCurrency: true })

const formattedAmount = computed(() =>
  props.showCurrency ? formatCurrency(Math.abs(props.amount)) : Math.abs(props.amount).toFixed(2)
)

const directionLabel = computed(() => {
  if (props.direction === 'DEBIT') return 'عليه'
  if (props.direction === 'CREDIT') return 'له'
  return 'الحساب متوازن'
})

const directionClass = computed(() => {
  if (props.direction === 'DEBIT') return 'debit'
  if (props.direction === 'CREDIT') return 'credit'
  return 'even'
})

const displayText = computed(() => `${formattedAmount.value} ${directionLabel.value}`)
</script>

<style scoped>
.balance-display { display: flex; flex-direction: column; align-items: inherit; font-feature-settings: 'tnum'; }
.size-sm .amount { font-size: var(--wa-text-base); font-weight: var(--wa-font-semibold); }
.size-md .amount { font-size: var(--wa-text-lg); font-weight: var(--wa-font-bold); }
.size-lg .amount { font-size: var(--wa-text-2xl); font-weight: var(--wa-font-bold); }
.direction-label { font-size: var(--wa-text-sm); font-weight: var(--wa-font-medium); margin-top: 2px; }
.debit .amount, .debit .direction-label { color: var(--wa-danger); }
.credit .amount, .credit .direction-label { color: var(--wa-success); }
.even .amount, .even .direction-label { color: var(--wa-text-tertiary); }
</style>
