<template>
  <div class="workbench-page">
    <WeighHeader :client-name="clientName" />
    <div class="main-content">
      <div class="middle-row">
        <InfoPanel class="info-panel" />
        <CenterPanel ref="centerPanelRef" class="center-panel" />
      </div>
      <RecordsPanel
        class="records-panel"
        @apply-pack-from-incomplete="handleApplyPackFromIncomplete"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useDeviceStore } from '../stores/device'
import { useAgent } from '../composables/useAgent'
import WeighHeader from '../components/WeighHeader.vue'
import InfoPanel from '../components/InfoPanel.vue'
import CenterPanel from '../components/CenterPanel.vue'
import RecordsPanel from '../components/RecordsPanel.vue'
import type { MultiPackRowPayload } from '../components/tables/MultiIncompleteTable.vue'

const deviceStore = useDeviceStore()
const centerPanelRef = ref<InstanceType<typeof CenterPanel> | null>(null)
const agent = useAgent()
const clientName = ref('')
let unsubscribe: (() => void) | null = null

onMounted(async () => {
  const [status, config] = await Promise.all([
    agent.getStatus(),
    agent.loadConfig(),
  ])
  deviceStore.setStatus(status)
  if (config?.clientName) clientName.value = config.clientName
  unsubscribe = agent.subscribeWeight(event => deviceStore.updateWeight(event))
})

onUnmounted(() => { unsubscribe?.() })

function handleApplyPackFromIncomplete(payload: MultiPackRowPayload) {
  centerPanelRef.value?.applyPackFromIncompleteRow(payload)
}
</script>

<style scoped>
.workbench-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f5f5;
  overflow: hidden;
}
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  overflow: hidden;
}
.middle-row {
  display: flex;
  gap: 12px;
  align-items: stretch;
}
.info-panel  { width: 220px; flex-shrink: 0; }
.center-panel { flex: 1; min-width: 0; }
.records-panel { flex: 1; min-height: 0; overflow: auto; }
</style>
