<template>
  <div class="avatar" :class="`size-${size}`" :style="{ background: bgColor }">
    <span class="initial">{{ initial }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  name?: string | null
  phone: string
  size?: 'sm' | 'md' | 'lg'
}>(), { size: 'md' })

const avatarColors = [
  'var(--wa-avatar-1)', 'var(--wa-avatar-2)', 'var(--wa-avatar-3)', 'var(--wa-avatar-4)',
  'var(--wa-avatar-5)', 'var(--wa-avatar-6)', 'var(--wa-avatar-7)', 'var(--wa-avatar-8)'
]

const initial = computed(() => {
  if (props.name) return props.name.charAt(0)
  return props.phone.replace(/\D/g, '').charAt(0) || '?'
})

const bgColor = computed(() => {
  let hash = 0
  for (const ch of props.phone) hash = ((hash << 5) - hash) + ch.charCodeAt(0)
  return avatarColors[Math.abs(hash) % avatarColors.length]
})
</script>

<style scoped>
.avatar {
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: white;
  font-weight: var(--wa-font-bold);
}
.size-sm { width: 32px; height: 32px; font-size: var(--wa-text-sm); }
.size-md { width: 40px; height: 40px; font-size: var(--wa-text-base); }
.size-lg { width: 56px; height: 56px; font-size: var(--wa-text-xl); }
</style>
