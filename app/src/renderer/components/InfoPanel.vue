<template>
  <div class="info-panel">
    <div class="field">
      <span class="label">操作员：</span>
      <span class="value">{{ operator }}</span>
    </div>
    <div class="field">
      <span class="label">班组：</span>
      <span class="value">{{ team }}</span>
    </div>
    <div class="divider" />
    <div class="field">
      <span class="label">毛重：</span>
      <span class="value weight">
        <span class="num">{{ grossWeight ?? 0 }}</span> kg
      </span>
    </div>
    <div class="field">
      <span class="label">净重：</span>
      <span class="value weight">
        <span class="num">{{ netWeight ?? 0 }}</span> kg
      </span>
    </div>
    <div class="field">
      <span class="label">皮重：</span>
      <span class="value weight">
        <span class="num">{{ tareWeight ?? 0 }}</span> kg
      </span>
    </div>
    <div class="divider" />
    <div class="field time-field">
      <span class="label">称重时间：</span>
      <span class="value time">{{ weighTime }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  operator?: string
  team?: string
  grossWeight?: number | null
  netWeight?: number | null
  tareWeight?: number | null
  weighTime?: string
}>(), {
  operator: '-',
  team: '-',
  grossWeight: null,
  netWeight: null,
  tareWeight: null,
  weighTime: '0000-00-00 00:00:00',
})
</script>

<style scoped>
.info-panel {
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.field {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.label {
  color: #333;
  font-size: 14px;
  white-space: nowrap;
  min-width: 80px;
  letter-spacing: 1px;
}
.value {
  color: #333;
  font-size: 14px;
  font-weight: bold;
}
.weight {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-left: auto;
}
.num {
  color: #D32F2F;
  font-weight: bold;
}
.time {
  font-size: 13px;
  color: #555;
}
.divider {
  height: 1px;
  background: #f0f0f0;
  margin: 4px 0;
}
.time-field {
  flex-direction: column;
  gap: 4px;
}
.time-field .label {
  min-width: unset;
}
</style>
