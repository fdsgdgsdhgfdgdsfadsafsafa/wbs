<template>
  <div class="packaging-page">
    <header>
      <button @click="router.back()">&#36820;&#22238;</button>
      <h2>&#21253;&#35013;&#20316;&#19994;</h2>
      <WeightDisplay :weight="deviceStore.currentWeight" :unit="deviceStore.currentUnit" />
    </header>
    <div class="orders">
      <div v-if="packagingStore.loading">&#21152;&#36733;&#20013;...</div>
      <div v-else-if="packagingStore.orders.length === 0">&#26242;&#26080;&#24453;&#22788;&#29702;&#35746;&#21333;</div>
      <div v-for="order in packagingStore.orders" :key="order.id" class="order-card">
        <div class="order-info">
          <strong>{{ order.productName }}</strong>
          <span>&#30446;&#26631;&#37325;&#37327;: {{ order.targetWeight }} kg</span>
          <span :class="['status', order.status.toLowerCase()]">{{ order.status }}</span>
        </div>
        <button
          v-if="order.status === 'PENDING'"
          :disabled="deviceStore.currentWeight == null"
          @click="confirmSubmit(order.id)"
        >
          &#30830;&#35748;&#21253;&#35013;
        </button>
      </div>
    </div>

    <div v-if="showConfirmDialog" class="confirm-dialog-overlay" @click="cancelSubmit">
      <div class="confirm-dialog" @click.stop>
        <h3>&#30830;&#35748;&#25552;&#20132;</h3>
        <p>&#24403;&#21069;&#37325;&#37327;: <strong>{{ deviceStore.currentWeight?.toFixed(2) ?? '--' }} {{ deviceStore.currentUnit }}</strong></p>
        <p>&#35831;&#30830;&#35748;&#37325;&#37327;&#27491;&#30830;&#21518;&#20877;&#25552;&#20132;</p>
        <div class="dialog-actions">
          <button class="btn-cancel" @click="cancelSubmit">&#21462;&#28040;</button>
          <button class="btn-confirm" @click="submit">&#30830;&#35748;&#25552;&#20132;</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { usePackagingStore } from '../stores/packaging'
import { useDeviceStore } from '../stores/device'
import { useAgent } from '../composables/useAgent'
import WeightDisplay from '../components/WeightDisplay.vue'

const router = useRouter()
const packagingStore = usePackagingStore()
const deviceStore = useDeviceStore()
const agent = useAgent()
let unsubscribe: (() => void) | null = null

const clientId = ref('')
const showConfirmDialog = ref(false)
const pendingOrderId = ref<number | null>(null)

onMounted(async () => {
  await packagingStore.fetchOrders()
  unsubscribe = agent.subscribeWeight(e => deviceStore.updateWeight(e))
  const cfg = await agent.loadConfig()
  if (cfg?.clientCode) clientId.value = cfg.clientCode
})

onUnmounted(() => { unsubscribe?.() })

function confirmSubmit(orderId: number) {
  if (!deviceStore.currentWeight) return
  pendingOrderId.value = orderId
  showConfirmDialog.value = true
}

function cancelSubmit() {
  showConfirmDialog.value = false
  pendingOrderId.value = null
}

async function submit() {
  if (!deviceStore.currentWeight || pendingOrderId.value === null) return
  showConfirmDialog.value = false
  await packagingStore.submitOrder(pendingOrderId.value, clientId.value, deviceStore.currentWeight)
  pendingOrderId.value = null
}
</script>

<style scoped>
.packaging-page { padding: 20px; }
header { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; }
h2 { flex: 1; }
.orders { display: grid; gap: 12px; }
.order-card { background: white; padding: 16px; border-radius: 8px; box-shadow: 0 1px 4px rgba(0,0,0,0.1); display: flex; justify-content: space-between; align-items: center; }
.order-info { display: flex; flex-direction: column; gap: 4px; }
.status.pending { color: #f57c00; }
.status.completed { color: #2e7d32; }
button { padding: 8px 16px; background: #388e3c; color: white; border: none; border-radius: 4px; cursor: pointer; }
button:disabled { opacity: 0.5; cursor: not-allowed; }
.confirm-dialog-overlay {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000;
}
.confirm-dialog { background: white; padding: 24px; border-radius: 8px; min-width: 300px; text-align: center; }
.confirm-dialog h3 { margin: 0 0 16px 0; }
.confirm-dialog p { margin: 8px 0; }
.dialog-actions { display: flex; gap: 12px; justify-content: center; margin-top: 20px; }
.btn-cancel { background: #757575; }
.btn-confirm { background: #1976d2; }
</style>
