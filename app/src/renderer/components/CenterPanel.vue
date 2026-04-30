<template>
  <div class="center-panel">
    <div class="factory-bar">
      <span class="factory-label">当前厂区：</span>
      <select class="factory-select" :value="factoryStore.currentFactoryType" @change="handleFactoryChange">
        <option v-for="f in factoryList" :key="f.type" :value="f.type">
          {{ f.name }}
        </option>
      </select>
    </div>
    <div class="tab-bar">
      <button
        type="button"
        v-for="tab in tabs"
        :key="tab.key"
        :class="['tab-btn', { active: workbenchStore.centerTab === tab.key }]"
        @click="workbenchStore.setCenterTab(tab.key)"
      >
        {{ tab.label }}
      </button>
    </div>
    <div class="tab-content">
      <!-- 铝板称重 -->
      <SheetWeighForm
        v-if="workbenchStore.centerTab === 'sheet'"
        @weigh="handleWeigh"
        @save="handleSave"
        @reset="handleReset"
      />
      <!-- 铝卷称重 -->
      <CoilWeighForm
        v-else-if="workbenchStore.centerTab === 'coil'"
        @weigh="handleWeigh"
        @save="handleSave"
        @reset="handleReset"
      />
      <!-- 多卷铝卷称重 -->
      <MultiCoilWeighForm
        v-else-if="workbenchStore.centerTab === 'multi-coil'"
        @weigh="handleWeigh"
        @save="handleSave"
        @reset="handleReset"
      />
      <!-- 多卷铝卷包装 -->
      <MultiCoilPackForm
        v-else-if="workbenchStore.centerTab === 'multi-pack'"
        ref="multiPackFormRef"
        @weigh="handleWeigh"
        @save="handleSave"
        @reset="handleReset"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue'
import { useWorkbenchStore, type CenterTabKey } from '../stores/workbench'
import { useFactoryStore, type FactoryType } from '../stores/factory'
import { FACTORY_LIST } from '../types/factory'
import type { MultiPackRowPayload } from './tables/MultiIncompleteTable.vue'

import SheetWeighForm from './forms/SheetWeighForm.vue'
import CoilWeighForm from './forms/CoilWeighForm.vue'
import MultiCoilWeighForm from './forms/MultiCoilWeighForm.vue'
import MultiCoilPackForm from './forms/MultiCoilPackForm.vue'

const workbenchStore = useWorkbenchStore()
const factoryStore = useFactoryStore()
const multiPackFormRef = ref<InstanceType<typeof MultiCoilPackForm> | null>(null)

const factoryList = FACTORY_LIST

const handleFactoryChange = (e: Event) => {
  const type = (e.target as HTMLSelectElement).value as FactoryType
  factoryStore.switchFactory(type)
}

const tabs = [
  { key: 'sheet' as CenterTabKey, label: '铝板称重' },
  { key: 'coil' as CenterTabKey, label: '铝卷称重' },
  { key: 'multi-coil' as CenterTabKey, label: '多卷铝卷称重' },
  { key: 'multi-pack' as CenterTabKey, label: '多卷铝卷包装' },
]

const handleWeigh = () => {
  console.log('称取重量')
}

const handleSave = (data: unknown) => {
  console.log('保存数据:', data)
}

const handleReset = () => {
  console.log('重置表单')
}

/** 双击多卷未完记录：切换到多卷包装并填充批号 */
async function applyPackFromIncompleteRow(payload: MultiPackRowPayload) {
  if (!payload.batchNo) return
  workbenchStore.setCenterTab('multi-pack')
  await nextTick()
  multiPackFormRef.value?.addRecord(payload)
}

defineExpose({
  applyPackFromIncompleteRow
})
</script>

<style scoped>
.center-panel {
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.factory-bar {
  display: flex;
  align-items: center;
  padding: 8px 16px;
  background: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
  gap: 8px;
}

.factory-label {
  font-size: 14px;
  color: #666;
}

.factory-select {
  padding: 4px 12px;
  font-size: 14px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
  min-width: 100px;
}

.tab-bar {
  display: flex;
  border-bottom: 1px solid #e0e0e0;
  padding: 0 16px;
}

.tab-btn {
  padding: 12px 16px;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  font-size: 14px;
  color: #555;
  margin-bottom: -1px;
}

.tab-btn.active {
  color: #000;
  border-bottom-color: #000;
  font-weight: 500;
}

.tab-content {
  padding: 16px;
  flex: 1;
  overflow-y: auto;
}
</style>
