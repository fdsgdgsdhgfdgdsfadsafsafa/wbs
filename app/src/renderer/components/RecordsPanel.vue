<template>
  <div class="records-panel">
    <div class="tab-bar">
      <button
        type="button"
        v-for="tab in tabs"
        :key="tab.key"
        :class="['tab-btn', { active: workbenchStore.recordsTab === tab.key }]"
        @click="workbenchStore.setRecordsTab(tab.key)"
      >
        {{ tab.label }}
      </button>
    </div>
    <div class="table-area">
      <SheetIncompleteTable v-if="workbenchStore.recordsTab === 'sheet-incomplete'" />
      <CoilIncompleteTable v-else-if="workbenchStore.recordsTab === 'coil-incomplete'" />
      <MultiIncompleteTable
        v-else-if="workbenchStore.recordsTab === 'multi-incomplete'"
        @dblclick-row="onMultiIncompleteDblClick"
      />
      <CompletedTable v-else-if="workbenchStore.recordsTab === 'completed'" />
    </div>
  </div>
</template>

<script setup lang="ts">
import SheetIncompleteTable from './tables/SheetIncompleteTable.vue'
import CoilIncompleteTable from './tables/CoilIncompleteTable.vue'
import MultiIncompleteTable, { type MultiPackRowPayload } from './tables/MultiIncompleteTable.vue'
import CompletedTable from './tables/CompletedTable.vue'
import { useWorkbenchStore, type RecordsTabKey } from '../stores/workbench'

const workbenchStore = useWorkbenchStore()

const emit = defineEmits<{
  applyPackFromIncomplete: [payload: MultiPackRowPayload]
}>()

const tabs = [
  { key: 'sheet-incomplete' as RecordsTabKey, label: '铝板未完成记录' },
  { key: 'coil-incomplete' as RecordsTabKey, label: '铝卷未完成记录' },
  { key: 'multi-incomplete' as RecordsTabKey, label: '多卷铝卷未完成记录' },
  { key: 'completed' as RecordsTabKey, label: '完成记录' },
]

function onMultiIncompleteDblClick(payload: MultiPackRowPayload) {
  emit('applyPackFromIncomplete', payload)
}
</script>

<style scoped>
.records-panel {
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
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
.table-area {
  flex: 1;
  padding: 0 16px 16px;
}
</style>
