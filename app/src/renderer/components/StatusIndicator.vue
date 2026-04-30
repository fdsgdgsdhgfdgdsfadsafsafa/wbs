<template>
  <span :class="['status-dot', connected ? 'online' : 'offline']">
    {{ connected ? '在线' : '离线' }}
    <span v-if="usingMock" class="mock-badge">Mock</span>
  </span>
</template>

<script setup lang="ts">
defineProps<{ connected: boolean; usingMock?: boolean }>()
</script>

<style scoped>
.status-dot { padding: 2px 10px; border-radius: 10px; font-size: 0.85rem; }
.online { background: #c8e6c9; color: #1b5e20; }
.offline { background: #ffcdd2; color: #b71c1c; }
.mock-badge { margin-left: 6px; background: #ffe0b2; color: #e65100; border-radius: 6px; padding: 1px 6px; font-size: 0.75rem; }
</style>
