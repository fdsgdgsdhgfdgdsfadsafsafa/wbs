import { defineStore } from 'pinia'
import { ref } from 'vue'
import { packagingApi } from '../api/packaging'
import type { PackagingOrder } from '../types'

export const usePackagingStore = defineStore('packaging', () => {
  const orders = ref<PackagingOrder[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchOrders() {
    loading.value = true
    try {
      const res = await packagingApi.listOrders()
      orders.value = res.data.data
    } catch (e: any) {
      error.value = e.message
    } finally { loading.value = false }
  }

  async function submitOrder(id: number, clientId: string, weight: number) {
    const res = await packagingApi.submitOrder(id, { clientId, actualWeight: weight })
    const idx = orders.value.findIndex(o => o.id === id)
    if (idx >= 0) orders.value[idx] = res.data.data
  }

  return { orders, loading, error, fetchOrders, submitOrder }
})
