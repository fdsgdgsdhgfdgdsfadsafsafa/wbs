<template>
  <div class="scales-settings">
    <div class="scales-header">
      <h3 class="section-title">磅秤</h3>
      <button v-if="modelsLoadFailed" type="button" class="btn-reload" @click="loadScaleModels">重新加载类型</button>
      <button type="button" class="btn-add" @click="addScale">+ 添加磅秤</button>
    </div>

    <div v-if="scales.length === 0" class="empty">暂未配置磅秤</div>

    <div v-for="(scale, index) in scales" :key="scale._id" class="scale-card">
      <div class="scale-card-header">
        <span class="scale-no">磅秤 {{ index + 1 }}</span>
        <select
          :value="scale.type"
          class="type-select"
          @change="onTypeChange(index, ($event.target as HTMLSelectElement).value)"
        >
          <option value="serial">串口</option>
          <option value="mqtt">MQTT</option>
          <option value="websocket">WebSocket</option>
          <option value="rabbitmq">RabbitMQ</option>
        </select>
        <select v-if="scale.type !== 'rabbitmq'" v-model="scales[index].scaleModel" class="model-select">
          <option value="">请选择磅秤类型</option>
          <option v-for="m in scaleModels" :key="m.id" :value="m.code">{{ m.name }}</option>
        </select>
        <label class="enabled-label">
          <input type="checkbox" v-model="scales[index].enabled" />
          启用
        </label>
        <button type="button" class="btn-delete" @click="deleteScale(index)">删除</button>
      </div>
      <div class="scale-card-body">
        <SerialForm    v-if="scale.type === 'serial'"    v-model="scales[index]" />
        <MqttForm      v-else-if="scale.type === 'mqtt'"      v-model="scales[index]" />
        <WebSocketForm v-else-if="scale.type === 'websocket'" v-model="scales[index]" />
        <RabbitMqForm  v-else-if="scale.type === 'rabbitmq'"  v-model="scales[index]" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { Scale, ScaleSource, SerialSource, MqttSource, WebSocketSource, RabbitMqSource } from '../types'
import SerialForm    from './source-forms/SerialForm.vue'
import MqttForm      from './source-forms/MqttForm.vue'
import WebSocketForm from './source-forms/WebSocketForm.vue'
import RabbitMqForm  from './source-forms/RabbitMqForm.vue'
import { getScaleModels } from '../api/scaleModels'
import type { ScaleModel } from '../api/scaleModels'

type ScaleWithId = Scale & { _id: string }

const scales = defineModel<ScaleWithId[]>({ required: true })

const scaleModels = ref<ScaleModel[]>([])
const modelsLoadFailed = ref(false)

async function loadScaleModels() {
  modelsLoadFailed.value = false
  try {
    scaleModels.value = await getScaleModels()
  } catch {
    scaleModels.value = []
    modelsLoadFailed.value = true
  }
}

onMounted(loadScaleModels)

function defaultForType(type: string): ScaleWithId {
  const id = crypto.randomUUID()
  const common = { _id: id, scaleModel: '', enabled: true }
  if (type === 'mqtt')      return { ...common, type: 'mqtt',      host: '', port: 1883, topic: '' } as MqttSource & typeof common
  if (type === 'websocket') return { ...common, type: 'websocket', url: '' } as WebSocketSource & typeof common
  if (type === 'rabbitmq')  return { ...common, type: 'rabbitmq',  host: '', port: 5672, virtualHost: '/', username: '', password: '', exchange: '' } as RabbitMqSource & typeof common
  return { ...common, type: 'serial', port: '', baudRate: 9600, dataBits: 8, stopBits: 1, parity: 'none' } as SerialSource & typeof common
}

function addScale() {
  scales.value.push(defaultForType('serial'))
}

function deleteScale(index: number) {
  if (!window.confirm(`确认删除磅秤 ${index + 1}？`)) return
  scales.value.splice(index, 1)
}

function onTypeChange(index: number, newType: string) {
  const current = scales.value[index]
  scales.value[index] = { ...defaultForType(newType), _id: current._id, scaleModel: current.scaleModel, enabled: current.enabled }
}
</script>

<style scoped>
.scales-settings { padding: 24px; }
.scales-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
.section-title { margin: 0; font-size: 16px; font-weight: 600; color: #333; }
.btn-reload { padding: 6px 14px; background: none; color: #1565C0; border: 1px solid #1565C0; border-radius: 4px; cursor: pointer; font-size: 14px; }
.btn-reload:hover { background: #e3f2fd; }
.btn-add { padding: 6px 14px; background: #1565C0; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 14px; }
.btn-add:hover { background: #1976D2; }
.empty { color: #aaa; font-size: 14px; text-align: center; padding: 40px 0; }
.scale-card { border: 1px solid #e0e0e0; border-radius: 6px; margin-bottom: 16px; overflow: hidden; }
.scale-card-header { display: flex; align-items: center; gap: 12px; padding: 10px 16px; background: #f5f5f5; border-bottom: 1px solid #e0e0e0; }
.scale-no { font-size: 14px; font-weight: 500; color: #333; }
.type-select { padding: 4px 8px; border: 1px solid #ccc; border-radius: 4px; font-size: 14px; }
.model-select { padding: 4px 8px; border: 1px solid #ccc; border-radius: 4px; font-size: 14px; }
.enabled-label { display: flex; align-items: center; gap: 4px; font-size: 14px; color: #333; cursor: pointer; white-space: nowrap; }
.btn-delete { margin-left: auto; padding: 4px 12px; background: #fff; color: #d32f2f; border: 1px solid #d32f2f; border-radius: 4px; cursor: pointer; font-size: 13px; }
.btn-delete:hover { background: #fdecea; }
.scale-card-body { padding: 16px; }
</style>
