// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useDeviceStore } from '../../../src/renderer/stores/device'

describe('useDeviceStore', () => {
  beforeEach(() => { setActivePinia(createPinia()) })

  it('initial state is disconnected', () => {
    const store = useDeviceStore()
    expect(store.connected).toBe(false)
    expect(store.currentWeight).toBeNull()
  })

  it('updateWeight sets weight', () => {
    const store = useDeviceStore()
    store.updateWeight({ scaleIndex: 0, weight: 12.35, unit: 'kg', sequence: 1, ts: new Date().toISOString() })
    expect(store.currentWeight).toBe(12.35)
  })

  it('setStatus updates connection state', () => {
    const store = useDeviceStore()
    store.setStatus({ online: true, serialConnected: true })
    expect(store.connected).toBe(true)
  })
})

