<template>
  <nav class="settings-nav">
    <button
      v-for="item in items"
      :key="item.key"
      type="button"
      :class="['nav-item', { active: modelValue === item.key }]"
      @click="emit('update:modelValue', item.key)"
    >
      {{ item.label }}
    </button>
  </nav>
</template>

<script setup lang="ts">
defineProps<{ modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
const items = [
  { key: 'general', label: '常规' },
  { key: 'scales', label: '磅秤' },
  { key: 'factory', label: '厂区配置' },
]
</script>

<style scoped>
.settings-nav {
  width: 140px;
  flex-shrink: 0;
  border-right: 1px solid #e0e0e0;
  padding: 8px 0;
  background: #fafafa;
}
.nav-item {
  display: block;
  width: 100%;
  padding: 10px 20px;
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: #333;
}
.nav-item.active {
  background: #e8f0fe;
  color: #1565C0;
  font-weight: 500;
}
.nav-item:hover:not(.active) {
  background: #f0f0f0;
}
</style>
