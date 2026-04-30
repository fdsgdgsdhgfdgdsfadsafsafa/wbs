import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { WeightEvent, DeviceStatus } from '../types'

export interface ScaleReading {
  index: number
  weight: number
  unit: string
}

export const useDeviceStore = defineStore('device', () => {
  const connected = ref(false)
  const serialConnected = ref(false)
  const usingMock = ref(false)
  const scaleWeights = ref(new Map<number, { weight: number; unit: string }>())

  const scaleList = computed<ScaleReading[]>(() =>
    [...scaleWeights.value.entries()]
      .sort(([a], [b]) => a - b)
      .map(([index, { weight, unit }]) => ({ index, weight, unit }))
  )

  const totalWeight = computed<number>(() =>
    [...scaleWeights.value.values()].reduce((sum, { weight }) => sum + weight, 0)
  )

  const currentWeight = computed<number | null>(() =>
    scaleWeights.value.get(0)?.weight ?? null
  )

  const currentUnit = computed<string>(() =>
    scaleWeights.value.get(0)?.unit ?? 'kg'
  )

  function setStatus(status: DeviceStatus) {
    connected.value = status.online
    serialConnected.value = status.serialConnected
    usingMock.value = status.usingMock ?? false
  }

  function updateWeight(event: WeightEvent) {
    const next = new Map(scaleWeights.value)
    next.set(event.scaleIndex, { weight: event.weight, unit: event.unit })
    scaleWeights.value = next
  }

  return {
    connected,
    serialConnected,
    usingMock,
    scaleWeights,
    scaleList,
    totalWeight,
    currentWeight,
    currentUnit,
    setStatus,
    updateWeight,
  }
})
