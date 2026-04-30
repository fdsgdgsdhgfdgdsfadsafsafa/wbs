<template>
  <div class="source-form">
    <div class="form-row">
      <label>串口</label>
      <div class="port-select-row">
        <select v-if="ports.length > 0" v-model="model.port" class="port-select">
          <option value="">请选择串口</option>
          <option v-for="p in ports" :key="p.path" :value="p.path">
            {{ p.friendlyName || p.path }}
          </option>
        </select>
        <input v-else v-model="model.port" placeholder="COM3" class="port-input" />
        <button type="button" class="btn-refresh" :disabled="loading" @click="loadPorts" title="刷新串口列表">
          {{ loading ? '刷新中...' : '刷新' }}
        </button>
      </div>
    </div>
    <div class="form-row">
      <label>波特率</label>
      <input v-model.number="model.baudRate" type="number" placeholder="9600" />
    </div>
    <div class="form-row">
      <label>数据位</label>
      <select v-model.number="model.dataBits">
        <option :value="8">8</option>
        <option :value="7">7</option>
      </select>
    </div>
    <div class="form-row">
      <label>停止位</label>
      <select v-model.number="model.stopBits">
        <option :value="1">1</option>
        <option :value="2">2</option>
      </select>
    </div>
    <div class="form-row">
      <label>校验位</label>
      <select v-model="model.parity">
        <option value="none">无</option>
        <option value="even">偶校验</option>
        <option value="odd">奇校验</option>
      </select>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { SerialSource } from '../../types'
import { useAgent } from '../../composables/useAgent'
import type { SerialPortInfo } from '../../composables/useAgent'

const model = defineModel<SerialSource>({ required: true })
const agent = useAgent()
const ports = ref<SerialPortInfo[]>([])
const loading = ref(false)

async function loadPorts() {
  loading.value = true
  try {
    ports.value = await agent.listSerialPorts()
  } catch {
    ports.value = []
  } finally {
    loading.value = false
  }
}

onMounted(loadPorts)
</script>

<style scoped src="./form.css" />

<style scoped>
.port-select-row { display: flex; gap: 6px; align-items: center; flex: 1; }
.port-select { flex: 1; padding: 4px 8px; border: 1px solid #ccc; border-radius: 4px; font-size: 14px; }
.port-input { flex: 1; }
.btn-refresh { padding: 4px 8px; border: 1px solid #ccc; border-radius: 4px; background: #fff; cursor: pointer; font-size: 14px; line-height: 1; }
.btn-refresh:hover:not(:disabled) { background: #f5f5f5; }
.btn-refresh:disabled { opacity: 0.5; cursor: default; }
</style>
