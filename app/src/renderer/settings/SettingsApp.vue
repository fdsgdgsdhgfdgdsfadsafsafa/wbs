<template>
  <div class="settings-app">
    <div class="settings-body">
      <SettingsNav v-model="activeTab" />
      <div class="settings-content">
        <GeneralSettings
          v-if="activeTab === 'general'"
          v-model="draft"
        />
        <ScalesSettings
          v-else-if="activeTab === 'scales'"
          v-model="draft.scales"
        />
        <FactorySettings v-else-if="activeTab === 'factory'" />
      </div>
    </div>
    <div class="settings-footer">
      <button
        type="button"
        class="btn-config-dir"
        @click="agent.openConfigDir()"
      >
        &#25171;&#24320;&#37197;&#32622;&#30446;&#24405;
      </button>
      <span v-if="statusMsg" :class="['status-msg', statusClass]">{{ statusMsg }}</span>
      <button type="button" class="btn-cancel" @click="goBack">&#21462;&#28040;</button>
      <button type="button" class="btn-save" :disabled="saving" @click="save">&#20445;&#23384;</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, toRaw } from 'vue'
import { useRouter } from 'vue-router'
import { useAgent } from '../composables/useAgent'
import type { AppConfig, Scale } from '../types'
import SettingsNav from './SettingsNav.vue'
import GeneralSettings from './GeneralSettings.vue'
import ScalesSettings from './ScalesSettings.vue'
import FactorySettings from './FactorySettings.vue'

const router = useRouter()
const agent = useAgent()
const activeTab = ref('general')
const saving = ref(false)
const statusMsg = ref('')
const statusClass = ref('')

const draft = ref<AppConfig>({
  clientName: '',
  clientCode: '',
  scales: [],
  serverBaseUrl: '',
  updateBaseUrl: '',
  logging: { level: 'INFO', retainDays: 30 },
})

const isInitialSetup = computed(() => {
  const cfg = draft.value
  return !cfg.clientName.trim() || !cfg.clientCode.trim() || !cfg.serverBaseUrl.trim() || !cfg.updateBaseUrl.trim()
})

onMounted(async () => {
  const cfg = await agent.loadConfig()
  if (cfg) {
    draft.value = {
      ...cfg,
      scales: cfg.scales.map((s: Scale) => ({ ...s, _id: crypto.randomUUID() })),
    }
  }
})

function goBack() {
  if (isInitialSetup.value) {
    window.alert('\u8bf7\u5148\u5b8c\u6210\u521d\u59cb\u914d\u7f6e\u3002')
    return
  }
  router.back()
}

async function save() {
  saving.value = true
  statusMsg.value = ''
  try {
    const raw = toRaw(draft.value)
    const cleaned = {
      ...raw,
      clientName: raw.clientName.trim(),
      clientCode: raw.clientCode.trim(),
      serverBaseUrl: raw.serverBaseUrl.trim(),
      updateBaseUrl: raw.updateBaseUrl.trim(),
      scales: raw.scales.map(({ _id, ...rest }: any) => rest),
    }

    if (!cleaned.clientName || !cleaned.clientCode || !cleaned.serverBaseUrl || !cleaned.updateBaseUrl) {
      statusMsg.value = '\u8bf7\u5b8c\u6574\u586b\u5199\u5ba2\u6237\u7aef\u540d\u79f0\u3001\u5ba2\u6237\u7aef\u7f16\u7801\u3001\u670d\u52a1\u7aef\u5730\u5740\u548c\u66f4\u65b0\u5730\u5740'
      statusClass.value = 'error'
      return
    }

    await agent.saveConfig(cleaned)
    statusMsg.value = '\u914d\u7f6e\u5df2\u4fdd\u5b58\uff0c\u7a0b\u5e8f\u5373\u5c06\u9000\u51fa'
    statusClass.value = 'success'
    window.alert('\u914d\u7f6e\u5df2\u4fdd\u5b58\uff0c\u8bf7\u91cd\u65b0\u6253\u5f00\u7a0b\u5e8f\u3002')
    await agent.quitApp()
  } catch {
    statusMsg.value = '\u4fdd\u5b58\u5931\u8d25\uff0c\u8bf7\u91cd\u8bd5'
    statusClass.value = 'error'
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.settings-app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  font-family: system-ui, sans-serif;
  background: #fff;
}
.settings-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}
.settings-content {
  flex: 1;
  overflow-y: auto;
}
.settings-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  padding: 12px 24px;
  border-top: 1px solid #e0e0e0;
  background: #fafafa;
}
.btn-config-dir {
  padding: 8px 14px;
  background: none;
  border: none;
  color: #1565C0;
  cursor: pointer;
  font-size: 13px;
  margin-right: auto;
  text-decoration: underline;
}
.btn-config-dir:hover { color: #1976D2; }
.status-msg { font-size: 13px; }
.status-msg.success { color: #2e7d32; }
.status-msg.error { color: #d32f2f; max-width: 480px; }
.btn-cancel {
  padding: 8px 20px;
  background: #fff;
  border: 1px solid #ccc;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}
.btn-save {
  padding: 8px 20px;
  background: #1565C0;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}
.btn-save:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-save:not(:disabled):hover { background: #1976D2; }
</style>
