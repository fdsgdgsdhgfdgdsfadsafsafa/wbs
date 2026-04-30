<template>
  <header class="main-header">
    <div class="header-left">
      <h1 class="system-title">成品称重系统</h1>
      <div class="location-selector">
        <span class="label">所属厂区：</span>
        <select
          class="factory-select"
          :value="store.currentFactoryId"
          @change="handleFactoryChange"
        >
          <option
            v-for="factory in store.config.factories"
            :key="factory.factoryId"
            :value="factory.factoryId"
          >
            {{ factory.factoryName }}
          </option>
        </select>
        <select
          class="area-select"
          :value="store.currentAreaId"
          @change="handleAreaChange"
        >
          <option
            v-for="area in currentFactoryAreaPoints"
            :key="area.areaId"
            :value="area.areaId"
          >
            {{ area.areaName }}
          </option>
        </select>
      </div>
    </div>
    <div class="header-right">
      <button class="btn-settings" @click="goToSettings">
        <span class="icon">⚙️</span>
        配置
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useWeighingConfigStore } from '../../stores/weighingConfig'

const router = useRouter()
const store = useWeighingConfigStore()

const currentFactoryAreaPoints = computed(() => {
  return store.currentFactory?.areaPoints || []
})

function handleFactoryChange(event: Event) {
  const select = event.target as HTMLSelectElement
  store.switchFactory(select.value)
}

function handleAreaChange(event: Event) {
  const select = event.target as HTMLSelectElement
  store.switchArea(select.value)
}

function goToSettings() {
  router.push('/settings')
}
</script>

<style scoped>
.main-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 32px;
}

.system-title {
  font-size: 20px;
  font-weight: 600;
  margin: 0;
  letter-spacing: 1px;
}

.location-selector {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.location-selector .label {
  opacity: 0.9;
}

.factory-select,
.area-select {
  padding: 6px 12px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  min-width: 100px;
}

.factory-select:focus,
.area-select:focus {
  outline: none;
  border-color: rgba(255, 255, 255, 0.6);
}

.factory-select option,
.area-select option {
  background: #fff;
  color: #333;
}

.header-right {
  display: flex;
  align-items: center;
}

.btn-settings {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-settings:hover {
  background: rgba(255, 255, 255, 0.3);
}

.btn-settings .icon {
  font-size: 16px;
}
</style>
