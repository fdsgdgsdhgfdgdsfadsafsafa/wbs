<template>
  <div class="weight-display">
    <div class="weight-value">
      <span class="number">{{ weight != null ? weight.toFixed(2) : '--' }}</span>
      <span class="unit">{{ unit }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ weight: number | null; unit: string }>()
</script>

<style scoped>
.weight-display { text-align: center; padding: 16px; }
.weight-value { font-size: 3rem; font-weight: bold; }
.unit { font-size: 1.5rem; margin-left: 8px; color: #666; }
</style>
