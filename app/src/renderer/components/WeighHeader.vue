<template>
  <header class="weigh-header">
    <div class="left">
      <span class="scale-name">{{ clientName }}</span>
      <div class="divider" />
    </div>

    <div v-if="deviceStore.scaleList.length > 1" class="scale-list">
      <div v-for="s in deviceStore.scaleList" :key="s.index" class="scale-item">
        <span class="scale-idx">{{ s.index + 1 }}</span>
        <span class="scale-weight">{{ s.weight.toFixed(0) }}</span>
        <span class="scale-unit">{{ s.unit }}</span>
      </div>
    </div>

    <div class="divider total-divider" />

    <div class="total">
      <span class="total-value">{{ deviceStore.totalWeight.toFixed(0) }}</span>
      <span class="total-unit">kg</span>
    </div>

    <div class="spacer" />
  </header>
</template>

<script setup lang="ts">
import { useDeviceStore } from '../stores/device'

withDefaults(defineProps<{ clientName?: string }>(), { clientName: '' })

const deviceStore = useDeviceStore()
</script>

<style scoped>
.weigh-header {
  display: flex;
  align-items: center;
  background: #000;
  padding: 0 24px;
  height: 80px;
  flex-shrink: 0;
  gap: 16px;
}
.left { display: flex; align-items: center; gap: 16px; flex-shrink: 0; }
.scale-name { color: #FFD600; font-size: 28px; font-weight: bold; letter-spacing: 2px; }
.divider { width: 2px; height: 48px; background: #444; }
.total-divider { margin-left: 8px; }
.scale-list {
  display: flex;
  align-items: center;
  gap: 24px;
}
.scale-item { display: flex; align-items: baseline; gap: 6px; }
.scale-idx { color: #FFD600; font-size: 15px; font-weight: 700; min-width: 14px; }
.scale-weight { color: #42A5F5; font-size: 22px; font-weight: 700; letter-spacing: 1px; }
.scale-unit { color: #42A5F5; font-size: 13px; font-weight: 500; }
.spacer { flex: 1; }
.total { display: flex; align-items: baseline; gap: 8px; flex-shrink: 0; min-width: 160px; justify-content: flex-end; }
.total-value { color: #1565C0; font-size: 48px; font-weight: 900; line-height: 1; letter-spacing: 2px; font-variant-numeric: tabular-nums; }
.total-unit { color: #1565C0; font-size: 22px; font-weight: 700; }
</style>
