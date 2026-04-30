<template>
  <div class="action-panel">
    <button class="action-btn" @click="emit('save')">保存数据 (S)</button>
    <button class="action-btn" @click="emit('reset')">重置 (R)</button>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  save: []
  reset: []
}>()
</script>

<style scoped>
.action-panel {
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: stretch;
}
.action-btn {
  padding: 10px 16px;
  background: #fff;
  color: #333;
  border: 1px solid #999;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  white-space: nowrap;
  transition: background 0.15s;
}
.action-btn:hover {
  background: #f5f5f5;
}
</style>
