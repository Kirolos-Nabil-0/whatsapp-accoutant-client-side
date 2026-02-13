<template>
  <div class="status-badge" :class="[`status-${status}`, `size-${size}`]" :aria-label="`حالة الاتصال: ${statusLabel}`">
    <span class="dot" />
    <span v-if="showLabel" class="label">{{ statusLabel }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  status: 'connected' | 'disconnected' | 'connecting'
  showLabel?: boolean
  size?: 'sm' | 'md'
}>(), { showLabel: false, size: 'sm' })

const statusLabel = computed(() => {
  const labels: Record<string, string> = {
    connected: 'متصل',
    disconnected: 'غير متصل',
    connecting: 'جاري الاتصال'
  }
  return labels[props.status]
})
</script>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--wa-space-1);
}
.dot {
  border-radius: 50%;
  flex-shrink: 0;
}
.size-sm .dot { width: 8px; height: 8px; }
.size-md .dot { width: 12px; height: 12px; }
.label {
  font-size: var(--wa-text-xs);
  font-weight: var(--wa-font-semibold);
}
.status-connected .dot { background: var(--wa-success); }
.status-connected .label { color: var(--wa-success); }
.status-disconnected .dot { background: var(--wa-danger); }
.status-disconnected .label { color: var(--wa-danger); }
.status-connecting .dot { background: var(--wa-warning); animation: pulse 1.5s infinite; }
.status-connecting .label { color: var(--wa-warning); }
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
</style>
